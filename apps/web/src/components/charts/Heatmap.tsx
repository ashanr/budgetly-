import { Tooltip } from 'recharts';
import type { HeatmapPoint } from '@expense-tracker/types';
import { formatCurrency, formatDate } from '../../lib/utils';
import { eachWeekOfInterval, parseISO, getDay, format, startOfYear, endOfYear } from 'date-fns';
import { cn } from '../../lib/utils';

interface HeatmapProps {
  data: HeatmapPoint[];
  currency?: string;
  year?: number;
}

function getColor(value: number, max: number): string {
  if (value === 0) return '';
  const ratio = value / max;
  if (ratio < 0.25) return 'bg-teal-100 dark:bg-teal-950';
  if (ratio < 0.5) return 'bg-teal-300 dark:bg-teal-700';
  if (ratio < 0.75) return 'bg-teal-500 dark:bg-teal-500';
  return 'bg-teal-700 dark:bg-teal-300';
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['', 'M', '', 'W', '', 'F', ''];

export default function Heatmap({ data, currency = 'USD', year = new Date().getFullYear() }: HeatmapProps) {
  const map = new Map(data.map((d) => [d.date, d.value]));
  const max = Math.max(...data.map((d) => d.value), 1);

  const start = startOfYear(new Date(year, 0, 1));
  const end = endOfYear(new Date(year, 0, 1));
  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 0 });

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          <div className="h-4" />
          {DAYS.map((d, i) => (
            <div key={i} className="h-3 w-3 flex items-center justify-center text-[10px] text-gray-400">
              {d}
            </div>
          ))}
        </div>

        {/* Weeks */}
        {weeks.map((weekStart, wi) => {
          const month = weekStart.getMonth();
          const showMonth = wi === 0 || format(weekStart, 'MM') !== format(weeks[wi - 1], 'MM');

          return (
            <div key={wi} className="flex flex-col gap-1">
              <div className="h-4 text-[10px] text-gray-400 text-center">
                {showMonth ? MONTHS[month] : ''}
              </div>
              {Array.from({ length: 7 }, (_, dayOffset) => {
                const d = new Date(weekStart);
                d.setDate(d.getDate() + dayOffset);
                if (d.getFullYear() !== year) return <div key={dayOffset} className="h-3 w-3" />;
                const dateStr = format(d, 'yyyy-MM-dd');
                const val = map.get(dateStr) ?? 0;
                const color = getColor(val, max);

                return (
                  <div
                    key={dayOffset}
                    className={cn(
                      'h-3 w-3 rounded-sm cursor-pointer group relative',
                      color || 'bg-gray-100 dark:bg-gray-800',
                    )}
                    title={`${formatDate(dateStr)}: ${formatCurrency(val, currency)}`}
                  />
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-500">
        <span>Less</span>
        {['bg-gray-100 dark:bg-gray-800', 'bg-teal-100 dark:bg-teal-950', 'bg-teal-300 dark:bg-teal-700', 'bg-teal-500', 'bg-teal-700 dark:bg-teal-300'].map((c, i) => (
          <div key={i} className={cn('h-3 w-3 rounded-sm', c)} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
