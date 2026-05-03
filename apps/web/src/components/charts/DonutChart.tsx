import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { CategoryBreakdown } from '@expense-tracker/types';
import { formatCurrency } from '../../lib/utils';

interface DonutChartProps {
  data: CategoryBreakdown[];
  currency?: string;
}

export default function DonutChart({ data, currency = 'USD' }: DonutChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No data available
      </div>
    );
  }

  const chartData = data.slice(0, 8).map((d) => ({
    name: d.categoryName,
    value: d.total,
    color: d.categoryColor,
    percentage: d.percentage,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) => [formatCurrency(value, currency), name]}
          contentStyle={{ borderRadius: '8px', border: '1px solid' }}
        />
        <Legend
          formatter={(value, entry) => {
            const payload = entry.payload as typeof chartData[0];
            return `${value} (${payload?.percentage?.toFixed(1)}%)`;
          }}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: '12px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
