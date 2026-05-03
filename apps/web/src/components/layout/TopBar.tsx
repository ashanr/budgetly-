import { Moon, Sun, Bell, LogOut, Menu } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { useLogout } from '../../hooks/useAuth';
import { getInitials } from '../../lib/utils';

export default function TopBar() {
  const { theme, toggleTheme, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();
  const logout = useLogout();

  return (
    <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center px-4 gap-3 flex-shrink-0 z-30">
      {/* Mobile menu button */}
      <button
        onClick={toggleSidebar}
        className="btn-ghost md:hidden p-1.5"
        aria-label="Toggle menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1" />

      {/* Theme toggle */}
      <button onClick={toggleTheme} className="btn-ghost p-2 rounded-lg" aria-label="Toggle theme">
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>

      {/* Notifications */}
      <button className="btn-ghost p-2 rounded-lg" aria-label="Notifications">
        <Bell className="h-4 w-4" />
      </button>

      {/* User avatar */}
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-xs font-semibold">
          {user ? getInitials(user.name) : 'U'}
        </div>
        <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">
          {user?.name}
        </span>
      </div>

      {/* Logout */}
      <button
        onClick={() => logout.mutate()}
        className="btn-ghost p-2 rounded-lg text-gray-500 hover:text-red-500"
        aria-label="Logout"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </header>
  );
}
