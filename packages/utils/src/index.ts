import { format, formatDistanceToNow, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns';

// ─── Currency ─────────────────────────────────────────────────────────────────

export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency: string = 'USD'): string {
  if (Math.abs(amount) >= 1_000_000) {
    return formatCurrency(amount / 1_000_000, currency) + 'M';
  }
  if (Math.abs(amount) >= 1_000) {
    return formatCurrency(amount / 1_000, currency) + 'K';
  }
  return formatCurrency(amount, currency);
}

export function parseCurrencyInput(value: string): number {
  return parseFloat(value.replace(/[^0-9.-]/g, '')) || 0;
}

// ─── Dates ────────────────────────────────────────────────────────────────────

export function formatDate(date: string | Date, pattern: string = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern);
}

export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function getMonthRange(date: Date = new Date()): { start: Date; end: Date } {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
}

export function getPreviousMonthRange(): { start: Date; end: Date } {
  const prevMonth = subMonths(new Date(), 1);
  return getMonthRange(prevMonth);
}

export function toISODateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function getCurrentMonthDateRange(): { startDate: string; endDate: string } {
  const { start, end } = getMonthRange();
  return {
    startDate: toISODateString(start),
    endDate: toISODateString(end),
  };
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationParams {
  page: number;
  limit: number;
  total: number;
}

export function buildPaginationMeta(params: PaginationParams) {
  const { page, limit, total } = params;
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

export function getOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

// ─── Numbers ──────────────────────────────────────────────────────────────────

export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100 * 100) / 100;
}

export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / Math.abs(previous)) * 100 * 100) / 100;
}

export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

// ─── Strings ──────────────────────────────────────────────────────────────────

export function truncate(str: string, maxLength: number = 50): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ─── Color ────────────────────────────────────────────────────────────────────

export function hexToRgba(hex: string, alpha: number = 1): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return `rgba(0,0,0,${alpha})`;
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export const DEFAULT_CATEGORY_COLORS = [
  '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6',
  '#3b82f6', '#10b981', '#f97316', '#ec4899',
  '#06b6d4', '#84cc16', '#6366f1', '#a855f7',
];
