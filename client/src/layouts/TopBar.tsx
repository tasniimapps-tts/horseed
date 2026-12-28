import { Bell, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPageTitle } from '../config/pageTitles';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const title = getPageTitle(pathname);
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-outline-variant bg-surface px-4 py-3 md:px-6">
      <div className="flex items-center gap-3">
        <button type="button" className="rounded-lg p-2 lg:hidden" onClick={onMenuClick} aria-label="Open menu">
          <Menu className="h-5 w-5 text-primary" />
        </button>
        <div>
          <h1 className="font-headline text-lg font-semibold text-primary sm:text-xl">{title}</h1>
          <p className="hidden text-xs text-on-surface-variant sm:block">{today}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="relative rounded-lg p-2 hover:bg-surface-container" aria-label="Notifications">
          <Bell className="h-5 w-5 text-on-surface-variant" />
        </button>
        <div className="hidden rounded-lg bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary sm:block">
          {user?.fullName ?? 'Computer Teacher'}
        </div>
      </div>
    </header>
  );
}