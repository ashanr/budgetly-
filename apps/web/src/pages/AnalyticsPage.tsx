import { useState } from 'react';
import { useAnalyticsSummary, useCategoryBreakdown, useSpendingTrends, useSpendingHeatmap } from '../hooks/useAnalytics';
import { formatCurrency } from '../lib/utils';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import TrendChart from '../components/charts/TrendChart';
import DonutChart from '../components/charts/DonutChart';
import Heatmap from '../components/charts/Heatmap';
import { SkeletonCard } from '../components/ui/Skeleton';
import Button from '../components/ui/Button';

export default function AnalyticsPage() {
  const [trendMonths, setTrendMonths] = useState(6);
  const { data: summary } = useAnalyticsSummary();
  const { data: categories = [], isLoading: catLoading } = useCategoryBreakdown();
  const { data: trends = [], isLoading: trendsLoading } = useSpendingTrends(trendMonths);
  const { data: heatmap = [], isLoading: heatLoading } = useSpendingHeatmap();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Spent</p>
          <p className="text-xl font-bold text-red-500">{formatCurrency(summary?.totalExpenses ?? 0)}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Income</p>
          <p className="text-xl font-bold text-emerald-500">{formatCurrency(summary?.totalIncome ?? 0)}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Net Savings</p>
          <p className={`text-xl font-bold ${(summary?.netSavings ?? 0) >= 0 ? 'text-teal-500' : 'text-red-500'}`}>
            {formatCurrency(summary?.netSavings ?? 0)}
          </p>
        </div>
      </div>

      {/* Trend chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Income vs Expenses</h2>
            <div className="flex gap-1">
              {[3, 6, 12].map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={trendMonths === m ? 'primary' : 'ghost'}
                  onClick={() => setTrendMonths(m)}
                >
                  {m}M
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {trendsLoading ? <SkeletonCard /> : <TrendChart data={trends} />}
        </CardContent>
      </Card>

      {/* Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Spending by Category</h2>
          </CardHeader>
          <CardContent className="p-3">
            {catLoading ? <SkeletonCard /> : <DonutChart data={categories} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Category Breakdown</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {categories.slice(0, 6).map((cat) => (
                <div key={cat.categoryId} className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat.categoryColor }} />
                  <span className="flex-1 text-sm text-gray-700 dark:text-gray-300 truncate">{cat.categoryName}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{cat.percentage.toFixed(1)}%</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {formatCurrency(cat.total)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Spending Heatmap</h2>
        </CardHeader>
        <CardContent>
          {heatLoading ? <SkeletonCard /> : <Heatmap data={heatmap} />}
        </CardContent>
      </Card>
    </div>
  );
}
