import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { mobileNavPrimary, navForRole } from '../config/navigation';
import { TopBar } from './TopBar';
import { MobileBottomNav } from './MobileBottomNav';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navItems = navForRole(user?.role);
  const showBottomNav = mobileNavPrimary(user?.role).length > 1;

  return (
    <div className="flex min-h-full bg-background">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-outline-variant bg-primary text-white transition-all lg:static ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'w-[72px]' : 'w-64'}`}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-academy-green font-headline text-lg font-bold">
            H
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate font-headline text-sm font-bold leading-tight">Horseed Academy</p>
              <p className="truncate text-xs text-white/70">Computer Studies</p>
            </div>
          ) : null}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-academy-green text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed ? <span>{label}</span> : null}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          {!collapsed ? (
            <div className="mb-2 rounded-lg bg-white/5 px-3 py-2">
              <p className="truncate text-sm font-semibold">{user?.fullName ?? 'User'}</p>
              <p className="truncate text-xs text-white/60">{user?.email}</p>
              <p className="mt-1 text-xs capitalize text-academy-green/90">{user?.role?.replace(/_/g, ' ').toLowerCase()}</p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            {!collapsed ? 'Sign out' : null}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden border-t border-white/10 p-2 text-white/70 hover:bg-white/5 lg:block"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="mx-auto h-4 w-4" /> : <ChevronLeft className="mx-auto h-4 w-4" />}
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenuClick={() => setMobileOpen(true)} />
        <main className={`flex-1 p-3 md:p-6 lg:p-8 ${showBottomNav ? 'pb-24 md:pb-6' : 'pb-6'}`}>
          <Outlet />
        </main>
        <MobileBottomNav onOpenMenu={() => setMobileOpen(true)} />
      </div>
    </div>
  );
}