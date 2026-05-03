import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import type { TrendPoint } from '@expense-tracker/types';
import { formatCurrency, formatMonthYear } from '../../lib/utils';

interface TrendChartProps {
  data: TrendPoint[];
  currency?: string;
}

export default function TrendChart({ data, currency = 'USD' }: TrendChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatMonthYear(d.date + '-01'),
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={formatted} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 12, fill: 'currentColor' }}
          tickLine={false}
          axisLine={false}
          className="text-gray-500"
        />
        <YAxis
          tick={{ fontSize: 12, fill: 'currentColor' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatCurrency(v, currency).replace('.00', '')}
          width={70}
          className="text-gray-500"
        />
        <Tooltip
          formatter={(value: number, name: string) => [formatCurrency(value, currency), name]}
          contentStyle={{
            backgroundColor: 'var(--tw-prose-body)',
            borderRadius: '8px',
            border: '1px solid',
          }}
          labelStyle={{ fontWeight: 600 }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="expenses"
          stroke="#ef4444"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
          name="Expenses"
        />
        <Line
          type="monotone"
          dataKey="income"
          stroke="#14b8a6"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
          name="Income"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
