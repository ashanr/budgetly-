import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { createIncomeSchema, type CreateIncomeInput } from '@expense-tracker/schemas';
import { RecurrenceRule } from '@expense-tracker/types';
import { useCreateIncome } from '../hooks/useIncome';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import { format } from 'date-fns';

const recurrenceOptions = Object.values(RecurrenceRule).map((v) => ({
  value: v,
  label: v.charAt(0).toUpperCase() + v.slice(1),
}));

export default function NewIncomePage() {
  const navigate = useNavigate();
  const createIncome = useCreateIncome();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateIncomeInput>({
    resolver: zodResolver(createIncomeSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      recurrence: RecurrenceRule.NONE,
      currency: 'USD',
    },
  });

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">New Income</h1>
      </div>

      <Card>
        <CardHeader>
          <p className="text-sm text-gray-500 dark:text-gray-400">Record a new income entry</p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) =>
              createIncome.mutate(data, { onSuccess: () => navigate('/income') }),
            )}
            className="space-y-4"
          >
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
              label="Source"
              placeholder="e.g. Salary, Freelance, Dividends"
              error={errors.source?.message}
              {...register('source')}
            />
            <Input
              label="Date"
              type="datetime-local"
              error={errors.date?.message}
              {...register('date')}
            />
            <Select
              label="Recurrence"
              options={recurrenceOptions}
              error={errors.recurrence?.message}
              {...register('recurrence')}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Description (optional)
              </label>
              <textarea
                className="input-base h-20 resize-none"
                placeholder="Additional details..."
                {...register('description')}
              />
            </div>
            <Button type="submit" loading={createIncome.isPending} className="w-full">
              Save Income
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
