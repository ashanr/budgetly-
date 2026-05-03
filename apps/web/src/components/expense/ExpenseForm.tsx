import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createExpenseSchema, type CreateExpenseInput } from '@expense-tracker/schemas';
import { PaymentMethod, RecurrenceRule } from '@expense-tracker/types';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { useCategories } from '../../hooks/useAnalytics';
import { format } from 'date-fns';

interface ExpenseFormProps {
  onSubmit: (data: CreateExpenseInput) => void;
  loading?: boolean;
  defaultValues?: Partial<CreateExpenseInput>;
}

const paymentOptions = Object.values(PaymentMethod).map((v) => ({
  value: v,
  label: v.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
}));

const recurrenceOptions = Object.values(RecurrenceRule).map((v) => ({
  value: v,
  label: v.charAt(0).toUpperCase() + v.slice(1),
}));

export default function ExpenseForm({ onSubmit, loading, defaultValues }: ExpenseFormProps) {
  const { data: categories = [] } = useCategories();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      paymentMethod: PaymentMethod.CASH,
      recurrence: RecurrenceRule.NONE,
      currency: 'USD',
      tags: [],
      ...defaultValues,
    },
  });

  const categoryOptions = categories.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register('amount', { valueAsNumber: true })}
        />
        <Input
          label="Currency"
          placeholder="USD"
          maxLength={3}
          error={errors.currency?.message}
          {...register('currency')}
        />
      </div>

      <Input
        label="Description"
        placeholder="What did you spend on?"
        error={errors.description?.message}
        {...register('description')}
      />

      <Input
        label="Date"
        type="datetime-local"
        error={errors.date?.message}
        {...register('date')}
      />

      <Select
        label="Category"
        options={categoryOptions}
        placeholder="Select category"
        error={errors.categoryId?.message}
        {...register('categoryId')}
      />

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Payment Method"
          options={paymentOptions}
          error={errors.paymentMethod?.message}
          {...register('paymentMethod')}
        />
        <Select
          label="Recurrence"
          options={recurrenceOptions}
          error={errors.recurrence?.message}
          {...register('recurrence')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Notes (optional)
        </label>
        <textarea
          className="input-base h-20 resize-none"
          placeholder="Additional notes..."
          {...register('notes')}
        />
      </div>

      <Button type="submit" loading={loading} className="w-full">
        Save Expense
      </Button>
    </form>
  );
}
