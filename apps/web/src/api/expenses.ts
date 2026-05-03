import api from '../lib/api';
import type { Expense, PaginatedResponse, ApiResponse } from '@expense-tracker/types';
import type { CreateExpenseInput, ExpenseFiltersInput } from '@expense-tracker/schemas';

export const expensesApi = {
  list: async (params: Partial<ExpenseFiltersInput> = {}): Promise<PaginatedResponse<Expense>> => {
    const res = await api.get('/expenses', { params });
    return res.data;
  },

  get: async (id: string): Promise<Expense> => {
    const res = await api.get<ApiResponse<Expense>>(`/expenses/${id}`);
    return res.data.data!;
  },

  create: async (data: CreateExpenseInput): Promise<Expense> => {
    const res = await api.post<ApiResponse<Expense>>('/expenses', data);
    return res.data.data!;
  },

  update: async (id: string, data: Partial<CreateExpenseInput>): Promise<Expense> => {
    const res = await api.patch<ApiResponse<Expense>>(`/expenses/${id}`, data);
    return res.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/expenses/${id}`);
  },

  monthlySummary: async (year?: number, month?: number): Promise<{ total: number }> => {
    const res = await api.get('/expenses/summary/monthly', { params: { year, month } });
    return res.data.data;
  },
};
