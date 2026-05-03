import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetsApi } from '../api/budgets';

export const BUDGET_KEYS = {
  all: ['budgets'] as const,
  list: () => ['budgets', 'list'] as const,
  detail: (id: string) => ['budgets', id] as const,
};

export function useBudgets() {
  return useQuery({
    queryKey: BUDGET_KEYS.list(),
    queryFn: budgetsApi.list,
  });
}

export function useCreateBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: budgetsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_KEYS.all }),
  });
}

export function useUpdateBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof budgetsApi.update>[1] }) =>
      budgetsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_KEYS.all }),
  });
}

export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: budgetsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_KEYS.all }),
  });
}
