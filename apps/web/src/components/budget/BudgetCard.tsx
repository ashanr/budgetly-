import type { Budget } from '@expense-tracker/types';
import { formatCurrency } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface BudgetCardProps {
  budget: Budget & { spent?: number; remaining?: number; percentage?: number };
}

export default function BudgetCard({ budget }: BudgetCardProps) {
  const spent = budget.spent ?? 0;
  const amount = Number(budget.amount);
  const percentage = budget.percentage ?? 0;
  const remaining = budget.remaining ?? amount - spent;

  const statusColor =
    percentage >= 90 ? 'text-red-500'
    : percentage >= 75 ? 'text-amber-500'
    : 'text-emerald-500';

  const barColor =
    percentage >= 90 ? 'bg-red-500'
    : percentage >= 75 ? 'bg-amber-500'
    : 'bg-teal-500';

  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{budget.name}</h3>
          {budget.category && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{budget.category.name}</p>
          )}
        </div>
        <span className={cn('text-xs font-semibold', statusColor)}>{percentage}%</span>
      </div>

      <BudgetProgress percentage={percentage} barColor={barColor} />

      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Spent: <span className="text-gray-900 dark:text-gray-100 font-medium">{formatCurrency(spent, budget.currency)}</span></span>
        <span>Budget: <span className="text-gray-900 dark:text-gray-100 font-medium">{formatCurrency(amount, budget.currency)}</span></span>
      </div>

      <div className="text-xs">
        <span className={remaining <= 0 ? 'text-red-500 font-medium' : 'text-gray-500 dark:text-gray-400'}>
          {remaining <= 0 ? `Over budget by ${formatCurrency(Math.abs(remaining), budget.currency)}` : `${formatCurrency(remaining, budget.currency)} remaining`}
        </span>
      </div>
    </div>
  );
}

export function BudgetProgress({ percentage, barColor }: { percentage: number; barColor?: string }) {
  return (
    <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
      <div
        className={cn('h-full rounded-full transition-all duration-500', barColor ?? 'bg-teal-500')}
        style={{ width: `${Math.min(percentage, 100)}%` }}
      />
    </div>
  );
}
