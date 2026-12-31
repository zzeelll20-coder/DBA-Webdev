import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/AppContext';
import { AccessDeniedPage } from '../pages/shared/AccessDeniedPage';
import { Role } from '../types';
import { HolidayLightsBar, ReindeerWidget, SnowOverlay } from './HolidayDecor';
import { ChristmasCursorTrail, HolidayMusicButton } from './HolidayEffects';
import { Button } from './ui';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  Member: [
    { label: 'Home', to: '/member', end: true },
    { label: 'Search catalog', to: '/member/catalog' },
    { label: 'My loans', to: '/member/loans' },
    { label: 'My fines', to: '/member/fines' },
    { label: 'Profile', to: '/profile' },
  ],
  Donor: [
    { label: 'Home', to: '/donor', end: true },
    { label: 'Submit donation', to: '/donor/donate' },
    { label: 'My donations', to: '/donor/donations' },
    { label: 'Profile', to: '/profile' },
  ],
  Librarian: [
    { label: 'Dashboard', to: '/librarian', end: true },
    { label: 'Catalog', to: '/librarian/catalog' },
    { label: 'Members', to: '/librarian/members' },
    { label: 'Borrow / Return', to: '/librarian/circulation' },
    { label: 'Overdue & fines', to: '/librarian/overdue' },
    { label: 'Donation review', to: '/librarian/donations' },
    { label: 'Import / Export', to: '/librarian/import-export' },
    { label: 'Profile', to: '/profile' },
  ],
  Admin: [
    { label: 'Dashboard', to: '/admin', end: true },
    { label: 'Users & roles', to: '/admin/users' },
    { label: 'Catalog', to: '/librarian/catalog' },
    { label: 'Members', to: '/librarian/members' },
    { label: 'Borrow / Return', to: '/librarian/circulation' },
    { label: 'Overdue & fines', to: '/librarian/overdue' },
    { label: 'Donation review', to: '/librarian/donations' },
    { label: 'Reports', to: '/admin/reports' },
    { label: 'Audit log', to: '/admin/audit' },
    { label: 'Import / Export', to: '/librarian/import-export' },
    { label: 'Profile', to: '/profile' },
  ],
};

export function LiblibLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shadow-xs ${
          dark ? 'bg-rose-600 text-white' : 'bg-emerald-700 text-white'
        }`}
      >
        L
      </div>
      <span
        className={`text-base font-semibold tracking-tight ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Liblib
      </span>
      <span
        className={`hidden sm:inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
          dark
            ? 'border-amber-200 bg-amber-300 text-emerald-950'
            : 'border-rose-200 bg-rose-50 text-rose-700'
        }`}
      >
        Happy Holiday
      </span>
    </div>
  );
}

export function AppShell({ children }: { children?: React.ReactNode }) {
  const { currentUser, service, snowEnabled, toggleSnow, lightsMode, cycleLights } = useLibrary();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const navItems = NAV_BY_ROLE[currentUser.role];
  const unreadAlerts = service.getNotificationsForCurrentRole().filter((n) => !n.read).length;

  const handleLogout = () => {
    service.logout();
    navigate('/login');
  };

  const sidebarNav = (
    <nav className="space-y-0.5 p-3">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          <span className="truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-rose-950 flex flex-col">
      <SnowOverlay />
      <ChristmasCursorTrail />

      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-emerald-950/90 text-white shadow-sm backdrop-blur-xs">
        <HolidayLightsBar />
        <div className="flex h-14 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-white hover:bg-white/10 lg:hidden cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
            <NavLink to="/" className="focus:outline-none">
              <LiblibLogo dark />
            </NavLink>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleSnow}
              title="Toggle snowfall"
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                snowEnabled
                  ? 'border-sky-300/40 bg-sky-500/25 text-white hover:bg-sky-500/35'
                  : 'border-white/20 bg-white/10 text-emerald-100 hover:bg-white/20'
              }`}
            >
              <span className="hidden md:inline">{snowEnabled ? 'Snow: On' : 'Snow: Off'}</span>
            </button>
            <button
              type="button"
              onClick={cycleLights}
              title="Cycle holiday lights"
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                lightsMode !== 'off'
                  ? 'border-amber-300/40 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                  : 'border-white/20 bg-white/10 text-emerald-100 hover:bg-white/20'
              }`}
            >
              <span className="hidden md:inline">Lights: {lightsMode}</span>
            </button>
            <HolidayMusicButton />
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white">
              Role: {currentUser.role}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate('/notifications')}
              className={
                unreadAlerts > 0
                  ? 'border-rose-300 text-rose-700 bg-white hover:bg-rose-50'
                  : 'border-white/25 bg-white/15 text-white hover:bg-white/25'
              }
            >
              Alerts ({unreadAlerts})
            </Button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-60 shrink-0 border-r border-white/15 bg-white/95 backdrop-blur-xs lg:flex lg:flex-col lg:justify-between pb-4">
          <div>{sidebarNav}</div>
          <ReindeerWidget />
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col justify-between border-r border-emerald-200 bg-white pb-4 pt-2 shadow-xl">
              <div>{sidebarNav}</div>
              <ReindeerWidget />
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl rounded-2xl bg-white/95 p-5 sm:p-6 shadow-xl border border-white/30">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}

export function RequireRole({
  allowed,
  children,
}: {
  allowed: Role[];
  children?: React.ReactNode;
}) {
  const { currentUser, service } = useLibrary();
  const location = useLocation();
  const lastLoggedKey = useRef<string | null>(null);

  const isUnauthorized = Boolean(currentUser && !allowed.includes(currentUser.role));

  useEffect(() => {
    if (!currentUser || !isUnauthorized) return;
    const key = `${currentUser.id}:${location.pathname}`;
    if (lastLoggedKey.current !== key) {
      lastLoggedKey.current = key;
      service.logAccessDenied(location.pathname, currentUser.role);
    }
  }, [currentUser, isUnauthorized, location.pathname, service]);

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (isUnauthorized) {
    return <AccessDeniedPage attemptedPath={location.pathname} />;
  }

  return <>{children ?? <Outlet />}</>;
}
