import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCreateExpense } from '../hooks/useExpenses';
import ExpenseForm from '../components/expense/ExpenseForm';
import Button from '../components/ui/Button';
import Card, { CardContent, CardHeader } from '../components/ui/Card';

export default function NewExpensePage() {
  const navigate = useNavigate();
  const createExpense = useCreateExpense();

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">New Expense</h1>
      </div>

      <Card>
        <CardHeader>
          <p className="text-sm text-gray-500 dark:text-gray-400">Fill in the details for your expense</p>
        </CardHeader>
        <CardContent>
          <ExpenseForm
            onSubmit={(data) => {
              createExpense.mutate(data, { onSuccess: () => navigate('/expenses') });
            }}
            loading={createExpense.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
