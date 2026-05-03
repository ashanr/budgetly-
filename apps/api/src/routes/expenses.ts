import { FastifyInstance } from 'fastify';
import { eq, and, or, gte, lte, ilike, desc, asc, sql, count } from 'drizzle-orm';
import { db } from '../db';
import { expenses, categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { createExpenseSchema, updateExpenseSchema, expenseFiltersSchema } from '@expense-tracker/schemas';
import { buildPaginationMeta, getOffset } from '@expense-tracker/utils';

export default async function expensesRoutes(fastify: FastifyInstance) {
  // List expenses
  fastify.get('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const q = expenseFiltersSchema.safeParse(request.query);
    if (!q.success) {
      return reply.status(400).send({ success: false, data: null, error: q.error.errors[0].message });
    }
    const { page, limit, categoryId, startDate, endDate, minAmount, maxAmount, search, sortBy, sortOrder } = q.data;

    const conditions = [eq(expenses.userId, sub)];
    if (categoryId) conditions.push(eq(expenses.categoryId, categoryId));
    if (startDate) conditions.push(gte(expenses.date, new Date(startDate)));
    if (endDate) conditions.push(lte(expenses.date, new Date(endDate)));
    if (minAmount) conditions.push(gte(expenses.amount, String(minAmount)));
    if (maxAmount) conditions.push(lte(expenses.amount, String(maxAmount)));
    if (search) conditions.push(ilike(expenses.description, `%${search}%`));

    const orderCol = sortBy === 'amount' ? expenses.amount
      : sortBy === 'description' ? expenses.description
      : expenses.date;
    const orderFn = sortOrder === 'asc' ? asc : desc;

    const [totalResult, rows] = await Promise.all([
      db.select({ count: count() }).from(expenses).where(and(...conditions)),
      db.select({
        id: expenses.id,
        userId: expenses.userId,
        categoryId: expenses.categoryId,
        amount: expenses.amount,
        currency: expenses.currency,
        description: expenses.description,
        date: expenses.date,
        paymentMethod: expenses.paymentMethod,
        recurrence: expenses.recurrence,
        tags: expenses.tags,
        notes: expenses.notes,
        receiptUrl: expenses.receiptUrl,
        createdAt: expenses.createdAt,
        updatedAt: expenses.updatedAt,
        category: {
          id: categories.id,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
      })
        .from(expenses)
        .leftJoin(categories, eq(expenses.categoryId, categories.id))
        .where(and(...conditions))
        .orderBy(orderFn(orderCol))
        .limit(limit)
        .offset(getOffset(page, limit)),
    ]);

    const total = totalResult[0].count;
    return reply.send({
      success: true,
      data: rows,
      error: null,
      meta: buildPaginationMeta({ page, limit, total }),
    });
  });

  // Get single expense
  fastify.get('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };

    const [row] = await db
      .select({
        id: expenses.id,
        userId: expenses.userId,
        categoryId: expenses.categoryId,
        amount: expenses.amount,
        currency: expenses.currency,
        description: expenses.description,
        date: expenses.date,
        paymentMethod: expenses.paymentMethod,
        recurrence: expenses.recurrence,
        tags: expenses.tags,
        notes: expenses.notes,
        receiptUrl: expenses.receiptUrl,
        createdAt: expenses.createdAt,
        updatedAt: expenses.updatedAt,
        category: {
          id: categories.id,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
      })
      .from(expenses)
      .leftJoin(categories, eq(expenses.categoryId, categories.id))
      .where(and(eq(expenses.id, id), eq(expenses.userId, sub)))
      .limit(1);

    if (!row) return reply.status(404).send({ success: false, data: null, error: 'Expense not found' });
    return reply.send({ success: true, data: row, error: null });
  });

  // Create expense
  fastify.post('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const body = createExpenseSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const { date, ...rest } = body.data;
    const [expense] = await db
      .insert(expenses)
      .values({ ...rest, userId: sub, date: new Date(date), amount: String(rest.amount) })
      .returning();
    return reply.status(201).send({ success: true, data: expense, error: null });
  });

  // Update expense
  fastify.patch('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const body = updateExpenseSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const { date, amount, ...rest } = body.data;
    const updateData: Record<string, unknown> = { ...rest, updatedAt: new Date() };
    if (date) updateData.date = new Date(date);
    if (amount !== undefined) updateData.amount = String(amount);

    const [updated] = await db
      .update(expenses)
      .set(updateData)
      .where(and(eq(expenses.id, id), eq(expenses.userId, sub)))
      .returning();
    if (!updated) return reply.status(404).send({ success: false, data: null, error: 'Expense not found' });
    return reply.send({ success: true, data: updated, error: null });
  });

  // Delete expense
  fastify.delete('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const [deleted] = await db
      .delete(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, sub)))
      .returning();
    if (!deleted) return reply.status(404).send({ success: false, data: null, error: 'Expense not found' });
    return reply.send({ success: true, data: { message: 'Expense deleted' }, error: null });
  });

  // Get monthly summary
  fastify.get('/summary/monthly', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { year, month } = request.query as { year?: string; month?: string };
    const now = new Date();
    const y = parseInt(year ?? String(now.getFullYear()), 10);
    const m = parseInt(month ?? String(now.getMonth() + 1), 10);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59);

    const [result] = await db
      .select({ total: sql<number>`coalesce(sum(${expenses.amount}::numeric), 0)` })
      .from(expenses)
      .where(and(eq(expenses.userId, sub), gte(expenses.date, start), lte(expenses.date, end)));

    return reply.send({ success: true, data: { total: Number(result.total) }, error: null });
  });
}
