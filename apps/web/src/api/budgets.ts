import api from '../lib/api';
import type { Budget, ApiResponse } from '@expense-tracker/types';
import type { CreateBudgetInput } from '@expense-tracker/schemas';

export const budgetsApi = {
  list: async (): Promise<Budget[]> => {
    const res = await api.get<ApiResponse<Budget[]>>('/budgets');
    return res.data.data ?? [];
  },

  get: async (id: string): Promise<Budget> => {
    const res = await api.get<ApiResponse<Budget>>(`/budgets/${id}`);
    return res.data.data!;
  },

  create: async (data: CreateBudgetInput): Promise<Budget> => {
    const res = await api.post<ApiResponse<Budget>>('/budgets', data);
    return res.data.data!;
  },

  update: async (id: string, data: Partial<CreateBudgetInput>): Promise<Budget> => {
    const res = await api.patch<ApiResponse<Budget>>(`/budgets/${id}`, data);
    return res.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/budgets/${id}`);
  },
};
