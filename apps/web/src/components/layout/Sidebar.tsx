import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, CreditCard, TrendingUp, PieChart, Target, Settings, ChevronLeft, Wallet,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useUIStore } from '../../stores/uiStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expenses', icon: CreditCard, label: 'Expenses' },
  { to: '/income', icon: TrendingUp, label: 'Income' },
  { to: '/budgets', icon: Target, label: 'Budgets' },
  { to: '/analytics', icon: PieChart, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-gray-200 dark:border-gray-800">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
          <Wallet className="h-4 w-4 text-white" />
        </div>
        {sidebarOpen && (
          <span className="text-base font-bold text-gray-900 dark:text-gray-100">Budgetly</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(isActive ? 'nav-link-active' : 'nav-link')}
          >
            <Icon className="flex-shrink-0 h-4 w-4" />
            {sidebarOpen && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse button */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={toggleSidebar}
          className="btn-ghost w-full justify-center"
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform', !sidebarOpen && 'rotate-180')} />
          {sidebarOpen && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );
}
