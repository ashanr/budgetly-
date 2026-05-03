import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, DollarSign, Target, Plus, ArrowRight } from 'lucide-react';
import { useAnalyticsSummary, useCategoryBreakdown, useSpendingTrends } from '../hooks/useAnalytics';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { useAuthStore } from '../stores/authStore';
import { formatCurrency, formatDate } from '../lib/utils';
import { SkeletonCard } from '../components/ui/Skeleton';
import TrendChart from '../components/charts/TrendChart';
import DonutChart from '../components/charts/DonutChart';
import ExpenseList from '../components/expense/ExpenseList';
import BudgetCard from '../components/budget/BudgetCard';
import Button from '../components/ui/Button';
import Card, { CardContent, CardHeader } from '../components/ui/Card';

function StatCard({
  title, value, change, icon: Icon, iconColor, currency,
}: {
  title: string; value: number; change?: number; icon: React.ElementType;
  iconColor: string; currency?: string;
}) {
  const isPositive = (change ?? 0) >= 0;
  const isExpense = title.toLowerCase().includes('expense');
  const goodChange = isExpense ? !isPositive : isPositive;

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">{title}</span>
        <div className={`p-2 rounded-lg ${iconColor}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        {formatCurrency(value, currency ?? 'USD')}
      </p>
      {change !== undefined && (
        <p className={`mt-1 text-xs flex items-center gap-1 ${goodChange ? 'text-emerald-500' : 'text-red-500'}`}>
          {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(change).toFixed(1)}% vs last month
        </p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary();
  const { data: categories = [], isLoading: catLoading } = useCategoryBreakdown();
  const { data: trends = [], isLoading: trendsLoading } = useSpendingTrends(6);
  const { data: expensesData, isLoading: expLoading } = useExpenses({ limit: 5 });
  const { data: budgets = [] } = useBudgets();

  const recentExpenses = expensesData?.data ?? [];
  const activeBudgets = budgets.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Here's your financial overview for {formatDate(new Date(), 'MMMM yyyy')}
          </p>
        </div>
        <Link to="/expenses/new">
          <Button size="sm">
            <Plus className="h-4 w-4" /> Add Expense
          </Button>
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Expenses"
              value={summary?.totalExpenses ?? 0}
              change={summary?.expensesVsLastMonth}
              icon={TrendingDown}
              iconColor="bg-red-50 dark:bg-red-950 text-red-500"
              currency={summary?.currency}
            />
            <StatCard
              title="Total Income"
              value={summary?.totalIncome ?? 0}
              change={summary?.incomeVsLastMonth}
              icon={TrendingUp}
              iconColor="bg-emerald-50 dark:bg-emerald-950 text-emerald-500"
              currency={summary?.currency}
            />
            <StatCard
              title="Net Savings"
              value={summary?.netSavings ?? 0}
              icon={DollarSign}
              iconColor="bg-teal-50 dark:bg-teal-950 text-teal-500"
              currency={summary?.currency}
            />
            <StatCard
              title="Budgets Active"
              value={budgets.length}
              icon={Target}
              iconColor="bg-purple-50 dark:bg-purple-950 text-purple-500"
            />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trend chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Spending Trends</h2>
          </CardHeader>
          <CardContent>
            {trendsLoading ? <SkeletonCard /> : <TrendChart data={trends} />}
          </CardContent>
        </Card>

        {/* Category breakdown */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">By Category</h2>
          </CardHeader>
          <CardContent className="p-3">
            {catLoading ? <SkeletonCard /> : <DonutChart data={categories} />}
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent expenses */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Recent Expenses</h2>
              <Link to="/expenses" className="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          {expLoading ? (
            <CardContent><SkeletonCard /></CardContent>
          ) : (
            <ExpenseList expenses={recentExpenses} />
          )}
        </Card>

        {/* Budget overview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Budget Overview</h2>
            <Link to="/budgets" className="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {activeBudgets.length ? (
            activeBudgets.map((budget) => <BudgetCard key={budget.id} budget={budget} />)
          ) : (
            <div className="card p-8 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No budgets set</p>
              <Link to="/budgets">
                <Button size="sm" variant="secondary">Create budget</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
