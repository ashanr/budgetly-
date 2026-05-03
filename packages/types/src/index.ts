// ─── Enums ───────────────────────────────────────────────────────────────────

export enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  BANK_TRANSFER = 'bank_transfer',
  DIGITAL_WALLET = 'digital_wallet',
  OTHER = 'other',
}

export enum RecurrenceRule {
  NONE = 'none',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum Period {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum GoalStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  PAUSED = 'paused',
  CANCELLED = 'cancelled',
}

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  EXPORT = 'export',
}

// ─── Core Domain Types ────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  currency: string;
  timezone: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  userId: string;
  refreshToken: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface Category {
  id: string;
  userId?: string | null;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Expense {
  id: string;
  userId: string;
  categoryId: string;
  category?: Category;
  amount: number;
  currency: string;
  description: string;
  date: string;
  paymentMethod: PaymentMethod;
  recurrence: RecurrenceRule;
  tags: string[];
  notes?: string | null;
  receiptUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Income {
  id: string;
  userId: string;
  categoryId?: string | null;
  category?: Category;
  amount: number;
  currency: string;
  source: string;
  description?: string | null;
  date: string;
  recurrence: RecurrenceRule;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId?: string | null;
  category?: Category;
  name: string;
  amount: number;
  currency: string;
  period: Period;
  startDate: string;
  endDate?: string | null;
  spent?: number;
  remaining?: number;
  percentage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  targetDate?: string | null;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: AuditAction;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  createdAt: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta?: Record<string, unknown>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  error: string | null;
  meta: PaginationMeta;
}

// ─── Analytics Types ──────────────────────────────────────────────────────────

export interface SpendingSummary {
  totalExpenses: number;
  totalIncome: number;
  netSavings: number;
  expensesVsLastMonth: number;
  incomeVsLastMonth: number;
  topCategory: string;
  currency: string;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  total: number;
  percentage: number;
  count: number;
}

export interface TrendPoint {
  date: string;
  expenses: number;
  income: number;
}

export interface HeatmapPoint {
  date: string;
  value: number;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  expiresIn: number;
}

// ─── Filter & Query Types ─────────────────────────────────────────────────────

export interface ExpenseFilters {
  page?: number;
  limit?: number;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  paymentMethod?: PaymentMethod;
  search?: string;
  tags?: string[];
  sortBy?: 'date' | 'amount' | 'description';
  sortOrder?: 'asc' | 'desc';
}

export interface IncomeFilters {
  page?: number;
  limit?: number;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  source?: string;
  sortBy?: 'date' | 'amount' | 'source';
  sortOrder?: 'asc' | 'desc';
}
