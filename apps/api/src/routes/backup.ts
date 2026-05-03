import { FastifyInstance } from 'fastify';
import { eq, and, gte, lte } from 'drizzle-orm';
import { db } from '../db';
import { expenses, income, categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { format } from 'date-fns';

export default async function backupRoutes(fastify: FastifyInstance) {
  // Export all data as JSON
  fastify.get('/export', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { startDate, endDate } = request.query as { startDate?: string; endDate?: string };

    const expenseConditions = [eq(expenses.userId, sub)];
    const incomeConditions = [eq(income.userId, sub)];
    if (startDate) {
      expenseConditions.push(gte(expenses.date, new Date(startDate)));
      incomeConditions.push(gte(income.date, new Date(startDate)));
    }
    if (endDate) {
      expenseConditions.push(lte(expenses.date, new Date(endDate)));
      incomeConditions.push(lte(income.date, new Date(endDate)));
    }

    const [expenseData, incomeData, categoryData] = await Promise.all([
      db.select().from(expenses).where(and(...expenseConditions)),
      db.select().from(income).where(and(...incomeConditions)),
      db.select().from(categories).where(eq(categories.userId, sub)),
    ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      expenses: expenseData,
      income: incomeData,
      categories: categoryData,
    };

    reply.header('Content-Type', 'application/json');
    reply.header(
      'Content-Disposition',
      `attachment; filename="budgetly-export-${format(new Date(), 'yyyy-MM-dd')}.json"`,
    );
    return reply.send(exportData);
  });

  // Export as CSV
  fastify.get('/export/csv', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const expenseData = await db.select().from(expenses).where(eq(expenses.userId, sub));

    const headers = ['Date', 'Description', 'Amount', 'Currency', 'Payment Method', 'Category', 'Tags', 'Notes'];
    const rows = expenseData.map((e) => [
      format(new Date(e.date), 'yyyy-MM-dd'),
      `"${e.description.replace(/"/g, '""')}"`,
      e.amount,
      e.currency,
      e.paymentMethod,
      e.categoryId,
      `"${((e.tags as string[]) || []).join(',')}"`,
      `"${(e.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    reply.header('Content-Type', 'text/csv');
    reply.header(
      'Content-Disposition',
      `attachment; filename="expenses-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
    );
    return reply.send(csv);
  });
}
