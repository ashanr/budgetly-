import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CreditCard, TrendingUp, Target, PieChart } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/expenses', icon: CreditCard, label: 'Expenses' },
  { to: '/income', icon: TrendingUp, label: 'Income' },
  { to: '/budgets', icon: Target, label: 'Budgets' },
  { to: '/analytics', icon: PieChart, label: 'Analytics' },
];

export default function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-40 flex">
      {navItems.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'flex-1 flex flex-col items-center justify-center py-2 text-xs gap-1 transition-colors',
              isActive
                ? 'text-teal-600 dark:text-teal-400'
                : 'text-gray-500 dark:text-gray-400',
            )
          }
        >
          <Icon className="h-5 w-5" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
