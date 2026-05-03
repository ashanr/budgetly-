import { FastifyInstance } from 'fastify';
import { eq, and, gte, lte, ilike, desc, asc, count } from 'drizzle-orm';
import { db } from '../db';
import { income, categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { createIncomeSchema, updateIncomeSchema, incomeFiltersSchema } from '@expense-tracker/schemas';
import { buildPaginationMeta, getOffset } from '@expense-tracker/utils';

export default async function incomeRoutes(fastify: FastifyInstance) {
  // List income
  fastify.get('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const q = incomeFiltersSchema.safeParse(request.query);
    if (!q.success) {
      return reply.status(400).send({ success: false, data: null, error: q.error.errors[0].message });
    }
    const { page, limit, categoryId, startDate, endDate, source, sortBy, sortOrder } = q.data;

    const conditions = [eq(income.userId, sub)];
    if (categoryId) conditions.push(eq(income.categoryId, categoryId));
    if (startDate) conditions.push(gte(income.date, new Date(startDate)));
    if (endDate) conditions.push(lte(income.date, new Date(endDate)));
    if (source) conditions.push(ilike(income.source, `%${source}%`));

    const orderCol = sortBy === 'amount' ? income.amount : sortBy === 'source' ? income.source : income.date;
    const orderFn = sortOrder === 'asc' ? asc : desc;

    const [totalResult, rows] = await Promise.all([
      db.select({ count: count() }).from(income).where(and(...conditions)),
      db.select({
        id: income.id,
        userId: income.userId,
        categoryId: income.categoryId,
        amount: income.amount,
        currency: income.currency,
        source: income.source,
        description: income.description,
        date: income.date,
        recurrence: income.recurrence,
        createdAt: income.createdAt,
        updatedAt: income.updatedAt,
        category: {
          id: categories.id,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
      })
        .from(income)
        .leftJoin(categories, eq(income.categoryId, categories.id))
        .where(and(...conditions))
        .orderBy(orderFn(orderCol))
        .limit(limit)
        .offset(getOffset(page, limit)),
    ]);

    return reply.send({
      success: true,
      data: rows,
      error: null,
      meta: buildPaginationMeta({ page, limit, total: totalResult[0].count }),
    });
  });

  // Get single income
  fastify.get('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const [row] = await db
      .select()
      .from(income)
      .where(and(eq(income.id, id), eq(income.userId, sub)))
      .limit(1);
    if (!row) return reply.status(404).send({ success: false, data: null, error: 'Income not found' });
    return reply.send({ success: true, data: row, error: null });
  });

  // Create income
  fastify.post('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const body = createIncomeSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const { date, ...rest } = body.data;
    const [created] = await db
      .insert(income)
      .values({ ...rest, userId: sub, date: new Date(date), amount: String(rest.amount) })
      .returning();
    return reply.status(201).send({ success: true, data: created, error: null });
  });

  // Update income
  fastify.patch('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const body = updateIncomeSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const { date, amount, ...rest } = body.data;
    const updateData: Record<string, unknown> = { ...rest, updatedAt: new Date() };
    if (date) updateData.date = new Date(date);
    if (amount !== undefined) updateData.amount = String(amount);
    const [updated] = await db
      .update(income)
      .set(updateData)
      .where(and(eq(income.id, id), eq(income.userId, sub)))
      .returning();
    if (!updated) return reply.status(404).send({ success: false, data: null, error: 'Income not found' });
    return reply.send({ success: true, data: updated, error: null });
  });

  // Delete income
  fastify.delete('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const [deleted] = await db
      .delete(income)
      .where(and(eq(income.id, id), eq(income.userId, sub)))
      .returning();
    if (!deleted) return reply.status(404).send({ success: false, data: null, error: 'Income not found' });
    return reply.send({ success: true, data: { message: 'Income deleted' }, error: null });
  });
}
