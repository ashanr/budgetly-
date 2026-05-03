import { FastifyInstance } from 'fastify';
import { eq, and, gte, lte, sql } from 'drizzle-orm';
import { db } from '../db';
import { budgets, expenses, categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { createBudgetSchema, updateBudgetSchema } from '@expense-tracker/schemas';

export default async function budgetsRoutes(fastify: FastifyInstance) {
  // List budgets with spend info
  fastify.get('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const now = new Date();

    const rows = await db
      .select({
        id: budgets.id,
        userId: budgets.userId,
        categoryId: budgets.categoryId,
        name: budgets.name,
        amount: budgets.amount,
        currency: budgets.currency,
        period: budgets.period,
        startDate: budgets.startDate,
        endDate: budgets.endDate,
        createdAt: budgets.createdAt,
        updatedAt: budgets.updatedAt,
        category: {
          id: categories.id,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
      })
      .from(budgets)
      .leftJoin(categories, eq(budgets.categoryId, categories.id))
      .where(eq(budgets.userId, sub));

    // Compute spent for each budget
    const budgetsWithSpent = await Promise.all(
      rows.map(async (budget) => {
        const conditions = [eq(expenses.userId, sub), gte(expenses.date, budget.startDate)];
        if (budget.endDate) conditions.push(lte(expenses.date, budget.endDate));
        else conditions.push(lte(expenses.date, now));
        if (budget.categoryId) conditions.push(eq(expenses.categoryId, budget.categoryId));

        const [spentResult] = await db
          .select({ total: sql<number>`coalesce(sum(${expenses.amount}::numeric), 0)` })
          .from(expenses)
          .where(and(...conditions));

        const spent = Number(spentResult.total);
        const budgetAmount = Number(budget.amount);
        const remaining = Math.max(budgetAmount - spent, 0);
        const percentage = budgetAmount > 0 ? Math.min((spent / budgetAmount) * 100, 100) : 0;

        return { ...budget, spent, remaining, percentage: Math.round(percentage) };
      }),
    );

    return reply.send({ success: true, data: budgetsWithSpent, error: null });
  });

  // Get single budget
  fastify.get('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const [row] = await db
      .select()
      .from(budgets)
      .where(and(eq(budgets.id, id), eq(budgets.userId, sub)))
      .limit(1);
    if (!row) return reply.status(404).send({ success: false, data: null, error: 'Budget not found' });
    return reply.send({ success: true, data: row, error: null });
  });

  // Create budget
  fastify.post('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const body = createBudgetSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const { startDate, endDate, amount, ...rest } = body.data;
    const [created] = await db
      .insert(budgets)
      .values({
        ...rest,
        userId: sub,
        amount: String(amount),
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
      })
      .returning();
    return reply.status(201).send({ success: true, data: created, error: null });
  });

  // Update budget
  fastify.patch('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const body = updateBudgetSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const { startDate, endDate, amount, ...rest } = body.data;
    const updateData: Record<string, unknown> = { ...rest, updatedAt: new Date() };
    if (startDate) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;
    if (amount !== undefined) updateData.amount = String(amount);

    const [updated] = await db
      .update(budgets)
      .set(updateData)
      .where(and(eq(budgets.id, id), eq(budgets.userId, sub)))
      .returning();
    if (!updated) return reply.status(404).send({ success: false, data: null, error: 'Budget not found' });
    return reply.send({ success: true, data: updated, error: null });
  });

  // Delete budget
  fastify.delete('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const [deleted] = await db
      .delete(budgets)
      .where(and(eq(budgets.id, id), eq(budgets.userId, sub)))
      .returning();
    if (!deleted) return reply.status(404).send({ success: false, data: null, error: 'Budget not found' });
    return reply.send({ success: true, data: { message: 'Budget deleted' }, error: null });
  });
}
