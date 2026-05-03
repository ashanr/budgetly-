import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { users } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { updateUserSchema, changePasswordSchema } from '@expense-tracker/schemas';

export default async function usersRoutes(fastify: FastifyInstance) {
  // Get profile
  fastify.get('/profile', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const [user] = await db.select().from(users).where(eq(users.id, sub)).limit(1);
    if (!user) return reply.status(404).send({ success: false, data: null, error: 'User not found' });
    const { passwordHash: _ph, resetPasswordToken: _rt, resetPasswordExpires: _re, ...safeUser } = user;
    return reply.send({ success: true, data: safeUser, error: null });
  });

  // Update profile
  fastify.patch('/profile', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const body = updateUserSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const [updated] = await db
      .update(users)
      .set({ ...body.data, updatedAt: new Date() })
      .where(eq(users.id, sub))
      .returning();
    const { passwordHash: _ph, resetPasswordToken: _rt, resetPasswordExpires: _re, ...safeUser } = updated;
    return reply.send({ success: true, data: safeUser, error: null });
  });

  // Change password
  fastify.post('/change-password', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    const body = changePasswordSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }
    const [user] = await db.select().from(users).where(eq(users.id, sub)).limit(1);
    if (!user) return reply.status(404).send({ success: false, data: null, error: 'User not found' });

    const valid = await bcrypt.compare(body.data.currentPassword, user.passwordHash);
    if (!valid) {
      return reply.status(400).send({ success: false, data: null, error: 'Current password is incorrect' });
    }

    const newHash = await bcrypt.hash(body.data.newPassword, 12);
    await db.update(users).set({ passwordHash: newHash, updatedAt: new Date() }).where(eq(users.id, sub));
    return reply.send({ success: true, data: { message: 'Password changed successfully' }, error: null });
  });

  // Delete account
  fastify.delete('/account', { preHandler: [requireAuth] }, async (request, reply) => {
    const { sub } = request.user as { sub: string };
    await db.delete(users).where(eq(users.id, sub));
    reply.clearCookie('refreshToken', { path: '/' });
    return reply.send({ success: true, data: { message: 'Account deleted' }, error: null });
  });
}
