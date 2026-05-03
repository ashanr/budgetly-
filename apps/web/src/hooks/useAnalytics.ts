import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../api/analytics';

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: analyticsApi.summary,
  });
}

export function useCategoryBreakdown(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: ['analytics', 'categories', params],
    queryFn: () => analyticsApi.categories(params),
  });
}

export function useSpendingTrends(months = 6) {
  return useQuery({
    queryKey: ['analytics', 'trends', months],
    queryFn: () => analyticsApi.trends(months),
  });
}

export function useSpendingHeatmap(year?: number) {
  return useQuery({
    queryKey: ['analytics', 'heatmap', year],
    queryFn: () => analyticsApi.heatmap(year),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { categoriesApi } = await import('../api/categories');
      return categoriesApi.list();
    },
  });
}
