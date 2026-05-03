import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2 } from 'lucide-react';
import { useExpense, useDeleteExpense, useUpdateExpense } from '../hooks/useExpenses';
import { formatCurrency, formatDate } from '../lib/utils';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import { PageLoader } from '../components/ui/LoadingSpinner';
import { useState } from 'react';
import Modal from '../components/ui/Modal';
import ExpenseForm from '../components/expense/ExpenseForm';

export default function ExpenseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: expense, isLoading } = useExpense(id!);
  const deleteExpense = useDeleteExpense();
  const updateExpense = useUpdateExpense();
  const [editOpen, setEditOpen] = useState(false);

  if (isLoading) return <PageLoader />;
  if (!expense) return <div className="text-center py-12 text-gray-500">Expense not found</div>;

  const handleDelete = () => {
    if (confirm('Delete this expense?')) {
      deleteExpense.mutate(id!, { onSuccess: () => navigate('/expenses') });
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Expense Detail</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Edit2 className="h-4 w-4" /> Edit
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} loading={deleteExpense.isPending}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
              style={{ backgroundColor: expense.category?.color + '20', color: expense.category?.color }}
            >
              {expense.category?.icon ?? '💳'}
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">{expense.description}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{expense.category?.name}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-3xl font-bold text-red-500">
            -{formatCurrency(Number(expense.amount), expense.currency)}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Date</p>
              <p className="font-medium">{formatDate(expense.date)}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Payment</p>
              <p className="font-medium capitalize">{expense.paymentMethod?.replace(/_/g, ' ')}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Recurrence</p>
              <p className="font-medium capitalize">{expense.recurrence}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Added</p>
              <p className="font-medium">{formatDate(expense.createdAt, 'MMM d, yyyy')}</p>
            </div>
          </div>

          {(expense.tags as string[])?.length > 0 && (
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-2">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {(expense.tags as string[]).map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>
          )}

          {expense.notes && (
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Notes</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                {expense.notes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Expense">
        <ExpenseForm
          defaultValues={{
            amount: Number(expense.amount),
            currency: expense.currency,
            description: expense.description,
            categoryId: expense.categoryId,
            paymentMethod: expense.paymentMethod as any,
            recurrence: expense.recurrence as any,
            notes: expense.notes,
          }}
          onSubmit={(data) => {
            updateExpense.mutate(
              { id: id!, data },
              { onSuccess: () => setEditOpen(false) },
            );
          }}
          loading={updateExpense.isPending}
        />
      </Modal>
    </div>
  );
}
