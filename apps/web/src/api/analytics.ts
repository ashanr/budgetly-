import api from '../lib/api';
import type { SpendingSummary, CategoryBreakdown, TrendPoint, HeatmapPoint, ApiResponse } from '@expense-tracker/types';

export const analyticsApi = {
  summary: async (): Promise<SpendingSummary> => {
    const res = await api.get<ApiResponse<SpendingSummary>>('/analytics/summary');
    return res.data.data!;
  },

  categories: async (params?: { startDate?: string; endDate?: string }): Promise<CategoryBreakdown[]> => {
    const res = await api.get<ApiResponse<CategoryBreakdown[]>>('/analytics/categories', { params });
    return res.data.data ?? [];
  },

  trends: async (months = 6): Promise<TrendPoint[]> => {
    const res = await api.get<ApiResponse<TrendPoint[]>>('/analytics/trends', { params: { months } });
    return res.data.data ?? [];
  },

  heatmap: async (year?: number): Promise<HeatmapPoint[]> => {
    const res = await api.get<ApiResponse<HeatmapPoint[]>>('/analytics/heatmap', { params: { year } });
    return res.data.data ?? [];
  },
};
