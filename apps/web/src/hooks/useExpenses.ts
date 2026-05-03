import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expensesApi } from '../api/expenses';
import type { ExpenseFiltersInput } from '@expense-tracker/schemas';

export const EXPENSE_KEYS = {
  all: ['expenses'] as const,
  list: (filters: Partial<ExpenseFiltersInput>) => ['expenses', 'list', filters] as const,
  detail: (id: string) => ['expenses', id] as const,
};

export function useExpenses(filters: Partial<ExpenseFiltersInput> = {}) {
  return useQuery({
    queryKey: EXPENSE_KEYS.list(filters),
    queryFn: () => expensesApi.list(filters),
  });
}

export function useExpense(id: string) {
  return useQuery({
    queryKey: EXPENSE_KEYS.detail(id),
    queryFn: () => expensesApi.get(id),
    enabled: !!id,
  });
}

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: expensesApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: EXPENSE_KEYS.all }),
  });
}

export function useUpdateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof expensesApi.update>[1] }) =>
      expensesApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: EXPENSE_KEYS.all }),
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: expensesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: EXPENSE_KEYS.all }),
  });
}
