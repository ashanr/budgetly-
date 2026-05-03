import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { incomeApi } from '../api/income';
import type { IncomeFiltersInput } from '@expense-tracker/schemas';

export const INCOME_KEYS = {
  all: ['income'] as const,
  list: (filters: Partial<IncomeFiltersInput>) => ['income', 'list', filters] as const,
  detail: (id: string) => ['income', id] as const,
};

export function useIncome(filters: Partial<IncomeFiltersInput> = {}) {
  return useQuery({
    queryKey: INCOME_KEYS.list(filters),
    queryFn: () => incomeApi.list(filters),
  });
}

export function useCreateIncome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: incomeApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: INCOME_KEYS.all }),
  });
}

export function useUpdateIncome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof incomeApi.update>[1] }) =>
      incomeApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: INCOME_KEYS.all }),
  });
}

export function useDeleteIncome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: incomeApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: INCOME_KEYS.all }),
  });
}
