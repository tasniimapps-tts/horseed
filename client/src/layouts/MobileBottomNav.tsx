import { Menu } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { mobileNavPrimary } from '../config/navigation';
import { useAuth } from '../context/AuthContext';

export function MobileBottomNav({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user } = useAuth();
  const items = mobileNavPrimary(user?.role);

  if (items.length <= 1) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(0,0,0,0.06)] lg:hidden">
      <div className="grid grid-cols-5 gap-0">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold ${
                isActive ? 'text-academy-green' : 'text-on-surface-variant'
              }`
            }
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
            <span className="max-w-full truncate">{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold text-on-surface-variant"
        >
          <Menu className="h-5 w-5" />
          Menu
        </button>
      </div>
    </nav>
  );
}