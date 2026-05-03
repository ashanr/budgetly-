import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Filter, Search } from 'lucide-react';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseList from '../components/expense/ExpenseList';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { SkeletonList } from '../components/ui/Skeleton';
import Card from '../components/ui/Card';

export default function ExpensesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useExpenses({ page, limit: 20, search: search || undefined });

  const expenses = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Expenses</h1>
        <Link to="/expenses/new">
          <Button size="sm"><Plus className="h-4 w-4" /> Add</Button>
        </Link>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <Input
          placeholder="Search expenses..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          leftIcon={<Search className="h-4 w-4" />}
          className="max-w-xs"
        />
      </div>

      {/* List */}
      <Card>
        {isLoading ? (
          <div className="p-4"><SkeletonList /></div>
        ) : (
          <ExpenseList expenses={expenses} />
        )}
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {meta.page} of {meta.totalPages} ({meta.total} total)
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={!meta.hasPrev}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={!meta.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
