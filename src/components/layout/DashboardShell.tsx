'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  GraduationCap,
  Palette,
  Printer,
  ClipboardList,
  Wallet,
  CreditCard,
  BarChart3,
  Layers,
  ShieldCheck,
  Bell,
  Settings,
  HelpCircle,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/services/auth/authContext';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { useWalletStore } from '@/stores/useWalletStore';
import { useSystemStore } from '@/stores/useSystemStore';
import { cn, formatINR } from '@/lib/utils';
import { Button, Card, ConfirmDialog } from '@/components/ui/Primitives';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Clean 3-role architecture: Owner -> Admin -> School (No Sub-Admin role)
// Owner CANNOT edit ID cards — Designer is excluded from Owner navigation.
const OWNER_NAV: NavItem[] = [
  { label: 'Overview', href: '/owner/dashboard', icon: LayoutDashboard },
  { label: 'Admins', href: '/owner/admins', icon: Users },
  { label: 'Schools', href: '/owner/schools', icon: Building2 },
  { label: 'Students', href: '/owner/students', icon: GraduationCap },
  { label: 'Orders', href: '/owner/orders', icon: ClipboardList },
  { label: 'Wallet', href: '/owner/wallet', icon: Wallet },
  { label: 'Payments', href: '/owner/payments', icon: CreditCard },
  { label: 'Reports', href: '/owner/reports', icon: BarChart3 },
  { label: 'Templates (View)', href: '/owner/templates', icon: Layers },
  { label: 'Permissions', href: '/owner/permissions', icon: ShieldCheck },
  { label: 'Notifications', href: '/owner/notifications', icon: Bell },
  { label: 'Settings', href: '/owner/settings', icon: Settings },
  { label: 'Help & Support', href: '/owner/support', icon: HelpCircle },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Schools & Panels', href: '/admin/schools', icon: Building2 },
  { label: 'Students', href: '/admin/students', icon: GraduationCap },
  { label: 'ID Card Designer', href: '/admin/designer', icon: Palette },
  { label: 'Templates', href: '/admin/templates', icon: Layers },
  { label: 'Print Center', href: '/admin/print-center', icon: Printer },
  { label: 'Orders', href: '/admin/orders', icon: ClipboardList },
  { label: 'Wallet', href: '/admin/wallet', icon: Wallet },
  { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function DashboardShell({
  role,
  children,
}: {
  role: 'owner' | 'admin' | 'sub_admin';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthLoading, logout, getRoleHomePath } = useAuth();
  const activeAdminId = useActiveAdminId();
  const admins = useWalletStore((s) => s.admins);
  const notifications = useSystemStore((s) => s.notifications);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace('/login');
    }
  }, [isAuthLoading, user, router]);

  if (isAuthLoading || !user) {
    return null;
  }

  const activeAdmin = activeAdminId
    ? admins.find((a) => a.id === activeAdminId)
    : undefined;

  // Strict Panel Isolation Guard (fail-closed):
  // Owner, Admin, Sub-Admin, and School panels are strictly isolated.
  const isUnauthorizedRole =
    (role === 'owner' && user.role !== 'owner') ||
    (role === 'admin' && user.role !== 'admin') ||
    (role === 'sub_admin' && user.role !== 'sub_admin');

  if (isUnauthorizedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <Card className="max-w-md w-full p-7 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Panel Access Restricted</h1>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Your current session (<strong>{user.roleTitle}</strong>) cannot access the{' '}
              <strong>{role.toUpperCase()}</strong> panel. Owner, Admin, and School panels are
              strictly separated.
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <Button
              variant="primary"
              onClick={() => router.push(getRoleHomePath(user.role))}
            >
              Return to My Panel
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                logout();
                router.push('/login');
              }}
            >
              Sign Out & Switch Account
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const navItems = role === 'owner' ? OWNER_NAV : ADMIN_NAV;

  const unreadCount = notifications.filter(
    (n) => !n.read && (n.roleTarget === role || n.roleTarget === 'all')
  ).length;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-300">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/80">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-base shadow-sm">
            C
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white leading-none">
              CARDEXA
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-widest text-slate-400">
              {role === 'owner' ? 'Owner Panel' : 'Admin Press Panel'}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-white' : 'text-slate-400')} />
              <span className="truncate">{item.label}</span>
              {active && <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-80" />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-3 space-y-2">
        {role !== 'owner' && (
          <Link
            href="/school/form/CMA-LKO-2026-TOKEN"
            className="flex items-center justify-between rounded-xl bg-navy-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-navy-800 transition"
          >
            <span>School Data Form</span>
            <ExternalLink className="h-3.5 w-3.5 text-brand-500" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Header — Strictly Isolated */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 backdrop-blur px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-[11px] font-semibold text-brand-800">
                {role === 'owner' ? 'CARDEXA Owner Console' : activeAdmin?.pressName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {role === 'admin' && activeAdmin && (
              <Link
                href="/admin/wallet"
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-100/70 transition"
              >
                <Wallet className="h-3.5 w-3.5 text-brand-600" />
                <span>Wallet: {formatINR(activeAdmin.walletBalance)}</span>
              </Link>
            )}

            <Link
              href={role === 'owner' ? '/owner/notifications' : '/admin/notifications'}
              className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2.5 pl-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                {role === 'owner' ? 'VR' : 'AS'}
              </div>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-semibold text-slate-900">
                  {role === 'owner' ? 'Vikramaditya Rao' : activeAdmin?.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {role === 'owner' ? 'Platform Owner' : 'Printing Press Admin'}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main
          key={pathname}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto animate-fadeIn"
        >
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={() => {
          logout();
          router.push('/login');
        }}
        title="Confirm Sign Out"
        description="Are you sure you want to end your current CARDEXA session?"
        confirmLabel="Sign Out"
      />
    </div>
  );
}
