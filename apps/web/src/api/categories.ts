import api from '../lib/api';
import type { Category, ApiResponse } from '@expense-tracker/types';
import type { CreateCategoryInput } from '@expense-tracker/schemas';

export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    const res = await api.get<ApiResponse<Category[]>>('/categories');
    return res.data.data ?? [];
  },

  create: async (data: CreateCategoryInput): Promise<Category> => {
    const res = await api.post<ApiResponse<Category>>('/categories', data);
    return res.data.data!;
  },

  update: async (id: string, data: Partial<CreateCategoryInput>): Promise<Category> => {
    const res = await api.patch<ApiResponse<Category>>(`/categories/${id}`, data);
    return res.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
