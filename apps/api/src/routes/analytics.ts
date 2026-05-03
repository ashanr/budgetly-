import { FastifyInstance } from 'fastify';
import { eq, and, gte, lte, sql, desc } from 'drizzle-orm';
import { format, subMonths, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns';
import { db } from '../db';
import { expenses, income, categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';

export default async function analyticsRoutes(fastify: FastifyInstance) {
  // Dashboard summary
  fastify.get('/summary', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const now = new Date();
    const currMonthStart = startOfMonth(now);
    const currMonthEnd = endOfMonth(now);
    const prevMonthStart = startOfMonth(subMonths(now, 1));
    const prevMonthEnd = endOfMonth(subMonths(now, 1));

    const [currExpenses, prevExpenses, currIncome, prevIncome] = await Promise.all([
      db.select({ total: sql<number>`coalesce(sum(${expenses.amount}::numeric), 0)` })
        .from(expenses)
        .where(and(eq(expenses.userId, sub), gte(expenses.date, currMonthStart), lte(expenses.date, currMonthEnd))),
      db.select({ total: sql<number>`coalesce(sum(${expenses.amount}::numeric), 0)` })
        .from(expenses)
        .where(and(eq(expenses.userId, sub), gte(expenses.date, prevMonthStart), lte(expenses.date, prevMonthEnd))),
      db.select({ total: sql<number>`coalesce(sum(${income.amount}::numeric), 0)` })
        .from(income)
        .where(and(eq(income.userId, sub), gte(income.date, currMonthStart), lte(income.date, currMonthEnd))),
      db.select({ total: sql<number>`coalesce(sum(${income.amount}::numeric), 0)` })
        .from(income)
        .where(and(eq(income.userId, sub), gte(income.date, prevMonthStart), lte(income.date, prevMonthEnd))),
    ]);

    const totalExpenses = Number(currExpenses[0].total);
    const prevTotalExpenses = Number(prevExpenses[0].total);
    const totalIncome = Number(currIncome[0].total);
    const prevTotalIncome = Number(prevIncome[0].total);

    const expensesChange = prevTotalExpenses === 0 ? 0
      : ((totalExpenses - prevTotalExpenses) / prevTotalExpenses) * 100;
    const incomeChange = prevTotalIncome === 0 ? 0
      : ((totalIncome - prevTotalIncome) / prevTotalIncome) * 100;

    return reply.send({
      success: true,
      data: {
        totalExpenses,
        totalIncome,
        netSavings: totalIncome - totalExpenses,
        expensesVsLastMonth: Math.round(expensesChange * 100) / 100,
        incomeVsLastMonth: Math.round(incomeChange * 100) / 100,
        currency: 'USD',
      },
      error: null,
    });
  });

  // Spending by category
  fastify.get('/categories', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { startDate, endDate } = request.query as { startDate?: string; endDate?: string };

    const now = new Date();
    const start = startDate ? new Date(startDate) : startOfMonth(now);
    const end = endDate ? new Date(endDate) : endOfMonth(now);

    const rows = await db
      .select({
        categoryId: expenses.categoryId,
        categoryName: categories.name,
        categoryColor: categories.color,
        categoryIcon: categories.icon,
        total: sql<number>`sum(${expenses.amount}::numeric)`,
        count: sql<number>`count(*)`,
      })
      .from(expenses)
      .leftJoin(categories, eq(expenses.categoryId, categories.id))
      .where(and(eq(expenses.userId, sub), gte(expenses.date, start), lte(expenses.date, end)))
      .groupBy(expenses.categoryId, categories.name, categories.color, categories.icon)
      .orderBy(desc(sql`sum(${expenses.amount}::numeric)`));

    const totalSpend = rows.reduce((acc, r) => acc + Number(r.total), 0);
    const result = rows.map((r) => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName ?? 'Unknown',
      categoryColor: r.categoryColor ?? '#6b7280',
      categoryIcon: r.categoryIcon ?? 'tag',
      total: Number(r.total),
      count: Number(r.count),
      percentage: totalSpend > 0 ? Math.round((Number(r.total) / totalSpend) * 10000) / 100 : 0,
    }));

    return reply.send({ success: true, data: result, error: null });
  });

  // Spending trends (last N months)
  fastify.get('/trends', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { months = '6' } = request.query as { months?: string };
    const numMonths = Math.min(parseInt(months, 10), 24);
    const now = new Date();

    const points = await Promise.all(
      Array.from({ length: numMonths }, (_, i) => {
        const d = subMonths(now, numMonths - 1 - i);
        const start = startOfMonth(d);
        const end = endOfMonth(d);
        return Promise.all([
          db.select({ total: sql<number>`coalesce(sum(${expenses.amount}::numeric), 0)` })
            .from(expenses)
            .where(and(eq(expenses.userId, sub), gte(expenses.date, start), lte(expenses.date, end))),
          db.select({ total: sql<number>`coalesce(sum(${income.amount}::numeric), 0)` })
            .from(income)
            .where(and(eq(income.userId, sub), gte(income.date, start), lte(income.date, end))),
        ]).then(([exp, inc]) => ({
          date: format(d, 'yyyy-MM'),
          expenses: Number(exp[0].total),
          income: Number(inc[0].total),
        }));
      }),
    );

    return reply.send({ success: true, data: points, error: null });
  });

  // Spending heatmap (current year daily)
  fastify.get('/heatmap', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { year } = request.query as { year?: string };
    const y = parseInt(year ?? String(new Date().getFullYear()), 10);
    const start = new Date(y, 0, 1);
    const end = new Date(y, 11, 31, 23, 59, 59);

    const rows = await db
      .select({
        date: sql<string>`date_trunc('day', ${expenses.date})::date::text`,
        value: sql<number>`sum(${expenses.amount}::numeric)`,
      })
      .from(expenses)
      .where(and(eq(expenses.userId, sub), gte(expenses.date, start), lte(expenses.date, end)))
      .groupBy(sql`date_trunc('day', ${expenses.date})::date`);

    const map = new Map(rows.map((r) => [r.date, Number(r.value)]));

    const days = eachDayOfInterval({ start, end: new Date() < end ? new Date() : end });
    const heatmap = days.map((d) => ({
      date: format(d, 'yyyy-MM-dd'),
      value: map.get(format(d, 'yyyy-MM-dd')) ?? 0,
    }));

    return reply.send({ success: true, data: heatmap, error: null });
  });
}
