import { useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createBudgetSchema, type CreateBudgetInput } from '@expense-tracker/schemas';
import { Period } from '@expense-tracker/types';
import { useBudgets, useCreateBudget, useDeleteBudget } from '../hooks/useBudgets';
import { useCategories } from '../hooks/useAnalytics';
import BudgetCard from '../components/budget/BudgetCard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/Skeleton';
import { format } from 'date-fns';

const periodOptions = Object.values(Period).map((v) => ({
  value: v,
  label: v.charAt(0).toUpperCase() + v.slice(1),
}));

function BudgetForm({ onSubmit, loading, categories }: {
  onSubmit: (data: CreateBudgetInput) => void;
  loading?: boolean;
  categories: { id: string; name: string }[];
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateBudgetInput>({
    resolver: zodResolver(createBudgetSchema),
    defaultValues: {
      period: Period.MONTHLY,
      currency: 'USD',
      startDate: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const catOptions = [
    { value: '', label: 'All categories' },
    ...categories.map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Budget Name" placeholder="e.g. Monthly Groceries" error={errors.name?.message} {...register('name')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Amount" type="number" step="0.01" min="0" error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
        <Input label="Currency" placeholder="USD" maxLength={3} {...register('currency')} />
      </div>
      <Select label="Category (optional)" options={catOptions} {...register('categoryId')} />
      <Select label="Period" options={periodOptions} error={errors.period?.message} {...register('period')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate')} />
        <Input label="End Date (optional)" type="date" {...register('endDate')} />
      </div>
      <Button type="submit" loading={loading} className="w-full">Create Budget</Button>
    </form>
  );
}

export default function BudgetsPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: budgets = [], isLoading } = useBudgets();
  const createBudget = useCreateBudget();
  const deleteBudget = useDeleteBudget();
  const { data: categories = [] } = useCategories();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Budgets</h1>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Budget
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : budgets.length === 0 ? (
        <div className="card py-12">
          <EmptyState
            icon={<Target className="h-6 w-6" />}
            title="No budgets created"
            description="Set spending limits for categories to stay on track."
            action={<Button size="sm" onClick={() => setCreateOpen(true)}>Create Budget</Button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((budget) => (
            <div key={budget.id} className="group relative">
              <BudgetCard budget={budget} />
              <button
                onClick={() => confirm('Delete this budget?') && deleteBudget.mutate(budget.id)}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 btn-ghost p-1.5 text-gray-400 hover:text-red-500 transition-opacity"
                aria-label="Delete budget"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Budget">
        <BudgetForm
          onSubmit={(data) => createBudget.mutate(data, { onSuccess: () => setCreateOpen(false) })}
          loading={createBudget.isPending}
          categories={categories}
        />
      </Modal>
    </div>
  );
}
