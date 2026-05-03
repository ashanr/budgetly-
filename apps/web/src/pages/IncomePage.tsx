import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrendingUp } from 'lucide-react';
import { useIncome, useDeleteIncome } from '../hooks/useIncome';
import { formatCurrency, formatDate } from '../lib/utils';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonList } from '../components/ui/Skeleton';

export default function IncomePage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useIncome({ page, limit: 20 });
  const deleteIncome = useDeleteIncome();

  const incomeList = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Income</h1>
        <Link to="/income/new">
          <Button size="sm"><Plus className="h-4 w-4" /> Add</Button>
        </Link>
      </div>

      <Card>
        {isLoading ? (
          <div className="p-4"><SkeletonList /></div>
        ) : incomeList.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="h-6 w-6" />}
            title="No income recorded"
            description="Track your income sources to get a complete financial picture."
            action={<Link to="/income/new"><Button size="sm">Add Income</Button></Link>}
          />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {incomeList.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 group">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{item.source}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(item.date, 'MMM d, yyyy')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-emerald-500">
                    +{formatCurrency(Number(item.amount), item.currency)}
                  </span>
                  <button
                    onClick={() => deleteIncome.mutate(item.id)}
                    className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 text-gray-400 hover:text-red-500 text-xs"
                    aria-label="Delete"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {meta.page} of {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={!meta.hasPrev} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button size="sm" variant="secondary" disabled={!meta.hasNext} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
