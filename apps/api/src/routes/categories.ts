import { FastifyInstance } from 'fastify';
import { eq, and, or, isNull } from 'drizzle-orm';
import { db } from '../db';
import { categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { createCategorySchema, updateCategorySchema } from '@expense-tracker/schemas';

export default async function categoriesRoutes(fastify: FastifyInstance) {
  // List categories (user's + defaults)
  fastify.get('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const rows = await db
      .select()
      .from(categories)
      .where(or(eq(categories.userId, sub), isNull(categories.userId)))
      .orderBy(categories.name);
    return reply.send({ success: true, data: rows, error: null });
  });

  // Create category
  fastify.post('/', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const body = createCategorySchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const [created] = await db
      .insert(categories)
      .values({ ...body.data, userId: sub, isDefault: false })
      .returning();
    return reply.status(201).send({ success: true, data: created, error: null });
  });

  // Update category
  fastify.patch('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const body = updateCategorySchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const [updated] = await db
      .update(categories)
      .set(body.data)
      .where(and(eq(categories.id, id), eq(categories.userId, sub)))
      .returning();
    if (!updated) return reply.status(404).send({ success: false, data: null, error: 'Category not found' });
    return reply.send({ success: true, data: updated, error: null });
  });

  // Delete category
  fastify.delete('/:id', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const { id } = request.params as { id: string };
    const [deleted] = await db
      .delete(categories)
      .where(and(eq(categories.id, id), eq(categories.userId, sub)))
      .returning();
    if (!deleted) return reply.status(404).send({ success: false, data: null, error: 'Category not found' });
    return reply.send({ success: true, data: { message: 'Category deleted' }, error: null });
  });
}
