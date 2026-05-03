import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../lib/utils';

export default function AppShell() {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      {/* Sidebar - desktop */}
      <div className={cn(
        'hidden md:flex flex-col fixed inset-y-0 left-0 z-40 transition-all duration-200',
        sidebarOpen ? 'w-60' : 'w-16',
      )}>
        <Sidebar />
      </div>

      {/* Main content */}
      <div className={cn(
        'flex flex-col flex-1 min-w-0 transition-all duration-200',
        sidebarOpen ? 'md:ml-60' : 'md:ml-16',
      )}>
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Bottom nav - mobile */}
      <BottomNav />
    </div>
  );
}
