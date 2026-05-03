import { useNavigate } from 'react-router-dom';
import type { Expense } from '@expense-tracker/types';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useDeleteExpense } from '../../hooks/useExpenses';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import { Trash2, Edit, CreditCard } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
}

export default function ExpenseList({ expenses }: ExpenseListProps) {
  const navigate = useNavigate();
  const deleteExpense = useDeleteExpense();

  if (!expenses.length) {
    return (
      <EmptyState
        icon={<CreditCard className="h-6 w-6" />}
        title="No expenses yet"
        description="Start tracking your spending by adding your first expense."
        action={
          <Button onClick={() => navigate('/expenses/new')} size="sm">
            Add Expense
          </Button>
        }
      />
    );
  }

  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-800">
      {expenses.map((expense) => (
        <ExpenseCard
          key={expense.id}
          expense={expense}
          onDelete={() => deleteExpense.mutate(expense.id)}
          onClick={() => navigate(`/expenses/${expense.id}`)}
        />
      ))}
    </div>
  );
}

function ExpenseCard({
  expense,
  onDelete,
  onClick,
}: {
  expense: Expense;
  onDelete: () => void;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer group transition-colors">
      {/* Category icon */}
      <div
        className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm"
        style={{ backgroundColor: expense.category?.color + '20', color: expense.category?.color }}
        onClick={onClick}
      >
        {expense.category?.icon ?? '💳'}
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0" onClick={onClick}>
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
          {expense.description}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {expense.category?.name} • {formatDate(expense.date, 'MMM d')}
        </p>
      </div>

      {/* Tags */}
      {(expense.tags as string[])?.length > 0 && (
        <div className="hidden sm:flex gap-1">
          {(expense.tags as string[]).slice(0, 2).map((tag) => (
            <Badge key={tag} size="sm">{tag}</Badge>
          ))}
        </div>
      )}

      {/* Amount */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-red-500">
          -{formatCurrency(Number(expense.amount), expense.currency)}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 text-gray-400 hover:text-red-500 transition-opacity"
          aria-label="Delete expense"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
