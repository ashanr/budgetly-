import { z } from 'zod';
import { PaymentMethod, RecurrenceRule, Period, GoalStatus } from '@expense-tracker/types';

// ─── Auth Schemas ─────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  currency: z.string().length(3).optional().default('USD'),
  timezone: z.string().optional().default('UTC'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

// ─── User Schemas ─────────────────────────────────────────────────────────────

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  currency: z.string().length(3).optional(),
  timezone: z.string().optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

// ─── Category Schemas ─────────────────────────────────────────────────────────

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  icon: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color'),
});

export const updateCategorySchema = createCategorySchema.partial();

// ─── Expense Schemas ──────────────────────────────────────────────────────────

export const createExpenseSchema = z.object({
  categoryId: z.string().uuid('Invalid category ID'),
  amount: z.number().positive('Amount must be positive').max(999999999),
  currency: z.string().length(3).optional().default('USD'),
  description: z.string().min(1).max(255),
  date: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  paymentMethod: z.nativeEnum(PaymentMethod).optional().default(PaymentMethod.CASH),
  recurrence: z.nativeEnum(RecurrenceRule).optional().default(RecurrenceRule.NONE),
  tags: z.array(z.string().max(50)).optional().default([]),
  notes: z.string().max(1000).optional().nullable(),
  receiptUrl: z.string().url().optional().nullable(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const expenseFiltersSchema = z.object({
  page: z.coerce.number().positive().optional().default(1),
  limit: z.coerce.number().positive().max(100).optional().default(20),
  categoryId: z.string().uuid().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minAmount: z.coerce.number().positive().optional(),
  maxAmount: z.coerce.number().positive().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  search: z.string().max(255).optional(),
  tags: z.string().optional(),
  sortBy: z.enum(['date', 'amount', 'description']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// ─── Income Schemas ───────────────────────────────────────────────────────────

export const createIncomeSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  amount: z.number().positive('Amount must be positive').max(999999999),
  currency: z.string().length(3).optional().default('USD'),
  source: z.string().min(1).max(255),
  description: z.string().max(500).optional().nullable(),
  date: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  recurrence: z.nativeEnum(RecurrenceRule).optional().default(RecurrenceRule.NONE),
});

export const updateIncomeSchema = createIncomeSchema.partial();

export const incomeFiltersSchema = z.object({
  page: z.coerce.number().positive().optional().default(1),
  limit: z.coerce.number().positive().max(100).optional().default(20),
  categoryId: z.string().uuid().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  source: z.string().optional(),
  sortBy: z.enum(['date', 'amount', 'source']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// ─── Budget Schemas ───────────────────────────────────────────────────────────

export const createBudgetSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  name: z.string().min(1).max(255),
  amount: z.number().positive('Amount must be positive').max(999999999),
  currency: z.string().length(3).optional().default('USD'),
  period: z.nativeEnum(Period).default(Period.MONTHLY),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
});

export const updateBudgetSchema = createBudgetSchema.partial();

// ─── Goal Schemas ─────────────────────────────────────────────────────────────

export const createGoalSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional().nullable(),
  targetAmount: z.number().positive('Target amount must be positive').max(999999999),
  currentAmount: z.number().min(0).optional().default(0),
  currency: z.string().length(3).optional().default('USD'),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.nativeEnum(GoalStatus).optional().default(GoalStatus.ACTIVE),
});

export const updateGoalSchema = createGoalSchema.partial();

// ─── Analytics Schemas ────────────────────────────────────────────────────────

export const analyticsQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  period: z.nativeEnum(Period).optional().default(Period.MONTHLY),
  currency: z.string().length(3).optional(),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ExpenseFiltersInput = z.infer<typeof expenseFiltersSchema>;
export type CreateIncomeInput = z.infer<typeof createIncomeSchema>;
export type UpdateIncomeInput = z.infer<typeof updateIncomeSchema>;
export type IncomeFiltersInput = z.infer<typeof incomeFiltersSchema>;
export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
