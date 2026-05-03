import api from '../lib/api';
import type { Income, PaginatedResponse, ApiResponse } from '@expense-tracker/types';
import type { CreateIncomeInput, IncomeFiltersInput } from '@expense-tracker/schemas';

export const incomeApi = {
  list: async (params: Partial<IncomeFiltersInput> = {}): Promise<PaginatedResponse<Income>> => {
    const res = await api.get('/income', { params });
    return res.data;
  },

  get: async (id: string): Promise<Income> => {
    const res = await api.get<ApiResponse<Income>>(`/income/${id}`);
    return res.data.data!;
  },

  create: async (data: CreateIncomeInput): Promise<Income> => {
    const res = await api.post<ApiResponse<Income>>('/income', data);
    return res.data.data!;
  },

  update: async (id: string, data: Partial<CreateIncomeInput>): Promise<Income> => {
    const res = await api.patch<ApiResponse<Income>>(`/income/${id}`, data);
    return res.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/income/${id}`);
  },
};
