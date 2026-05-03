import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { addDays } from 'date-fns';
import { eq, and, gt } from 'drizzle-orm';
import { db } from '../db';
import { users, sessions, categories } from '../db/schema';
import { requireAuth } from '../middleware/auth';
import { registerSchema, loginSchema } from '@expense-tracker/schemas';
import { env } from '../config/env';

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: 'utensils', color: '#f59e0b' },
  { name: 'Transportation', icon: 'car', color: '#3b82f6' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#ec4899' },
  { name: 'Entertainment', icon: 'tv', color: '#8b5cf6' },
  { name: 'Health & Medical', icon: 'heart', color: '#ef4444' },
  { name: 'Housing', icon: 'home', color: '#10b981' },
  { name: 'Education', icon: 'book', color: '#14b8a6' },
  { name: 'Travel', icon: 'plane', color: '#f97316' },
  { name: 'Personal Care', icon: 'user', color: '#06b6d4' },
  { name: 'Utilities', icon: 'zap', color: '#84cc16' },
  { name: 'Investments', icon: 'trending-up', color: '#6366f1' },
  { name: 'Other', icon: 'tag', color: '#6b7280' },
];

export default async function authRoutes(fastify: FastifyInstance) {
  // Register
  fastify.post('/register', async (request, reply) => {
    const body = registerSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }

    const { email, password, name, currency, timezone } = body.data;

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return reply.status(409).send({ success: false, data: null, error: 'Email already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(users).values({
      email,
      name,
      passwordHash,
      currency: currency ?? 'USD',
      timezone: timezone ?? 'UTC',
    }).returning();

    // Seed default categories for the new user
    await db.insert(categories).values(
      DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id, isDefault: true })),
    );

    const accessToken = fastify.jwt.sign({ sub: user.id, email: user.email });
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const expiresAt = addDays(new Date(), 7);

    await db.insert(sessions).values({
      userId: user.id,
      refreshToken,
      userAgent: request.headers['user-agent'] ?? null,
      ipAddress: request.ip,
      expiresAt,
    });

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    const { passwordHash: _ph, resetPasswordToken: _rt, resetPasswordExpires: _re, ...safeUser } = user;

    return reply.status(201).send({
      success: true,
      data: { user: safeUser, accessToken, expiresIn: 900 },
      error: null,
    });
  });

  // Login
  fastify.post('/login', async (request, reply) => {
    const body = loginSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ success: false, data: null, error: body.error.errors[0].message });
    }

    const { email, password } = body.data;
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return reply.status(401).send({ success: false, data: null, error: 'Invalid email or password' });
    }

    const accessToken = fastify.jwt.sign({ sub: user.id, email: user.email });
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const expiresAt = addDays(new Date(), 7);

    await db.insert(sessions).values({
      userId: user.id,
      refreshToken,
      userAgent: request.headers['user-agent'] ?? null,
      ipAddress: request.ip,
      expiresAt,
    });

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    const { passwordHash: _ph, resetPasswordToken: _rt, resetPasswordExpires: _re, ...safeUser } = user;

    return reply.send({
      success: true,
      data: { user: safeUser, accessToken, expiresIn: 900 },
      error: null,
    });
  });

  // Refresh token
  fastify.post('/refresh', async (request, reply) => {
    const refreshToken = (request.cookies as Record<string, string>)['refreshToken'];
    if (!refreshToken) {
      return reply.status(401).send({ success: false, data: null, error: 'No refresh token' });
    }

    const [session] = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.refreshToken, refreshToken), gt(sessions.expiresAt, new Date())))
      .limit(1);

    if (!session) {
      return reply.status(401).send({ success: false, data: null, error: 'Invalid or expired refresh token' });
    }

    const [user] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
    if (!user) {
      return reply.status(401).send({ success: false, data: null, error: 'User not found' });
    }

    const newAccessToken = fastify.jwt.sign({ sub: user.id, email: user.email });
    const newRefreshToken = crypto.randomBytes(64).toString('hex');
    const expiresAt = addDays(new Date(), 7);

    await db.delete(sessions).where(eq(sessions.id, session.id));
    await db.insert(sessions).values({
      userId: user.id,
      refreshToken: newRefreshToken,
      userAgent: request.headers['user-agent'] ?? null,
      ipAddress: request.ip,
      expiresAt,
    });

    reply.setCookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return reply.send({
      success: true,
      data: { accessToken: newAccessToken, expiresIn: 900 },
      error: null,
    });
  });

  // Logout
  fastify.post('/logout', { preHandler: [requireAuth] }, async (request, reply) => {
    const refreshToken = (request.cookies as Record<string, string>)['refreshToken'];
    if (refreshToken) {
      await db.delete(sessions).where(eq(sessions.refreshToken, refreshToken));
    }
    reply.clearCookie('refreshToken', { path: '/' });
    return reply.send({ success: true, data: null, error: null });
  });

  // Get current user
  fastify.get('/me', { preHandler: [requireAuth] }, async (request, reply) => {
    const payload = request.user as { sub: string };
    const [user] = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
    if (!user) {
      return reply.status(404).send({ success: false, data: null, error: 'User not found' });
    }
    const { passwordHash: _ph, resetPasswordToken: _rt, resetPasswordExpires: _re, ...safeUser } = user;
    return reply.send({ success: true, data: { user: safeUser }, error: null });
  });

  // Forgot password
  fastify.post('/forgot-password', async (request, reply) => {
    const { email } = request.body as { email: string };
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    // Always respond OK to prevent email enumeration
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expires = addDays(new Date(), 1);
      await db.update(users)
        .set({ resetPasswordToken: token, resetPasswordExpires: expires })
        .where(eq(users.id, user.id));
      // In production, send email with reset link
    }

    return reply.send({
      success: true,
      data: { message: 'If that email exists, a reset link has been sent.' },
      error: null,
    });
  });

  // Reset password
  fastify.post('/reset-password', async (request, reply) => {
    const { token, password } = request.body as { token: string; password: string };
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.resetPasswordToken, token), gt(users.resetPasswordExpires!, new Date())))
      .limit(1);

    if (!user) {
      return reply.status(400).send({ success: false, data: null, error: 'Invalid or expired token' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await db.update(users)
      .set({ passwordHash, resetPasswordToken: null, resetPasswordExpires: null })
      .where(eq(users.id, user.id));

    // Invalidate all sessions
    await db.delete(sessions).where(eq(sessions.userId, user.id));

    return reply.send({ success: true, data: { message: 'Password reset successfully' }, error: null });
  });
}
