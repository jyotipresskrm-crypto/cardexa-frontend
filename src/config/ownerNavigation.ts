/**
 * CARDEXA Enterprise Owner Super Admin — Grouped Sidebar Navigation Config
 * Target Path: src/config/ownerNavigation.ts
 *
 * Implements the exact 6-section enterprise Owner sidebar structure.
 * Used by OwnerSidebar in Phase 2 (separate from AdminShell).
 */

export type OwnerNavIconKey =
  | 'LayoutDashboard'
  | 'BarChart3'
  | 'Users'
  | 'UserCog'
  | 'Building2'
  | 'GraduationCap'
  | 'CreditCard'
  | 'ClipboardList'
  | 'Palette'
  | 'Layers'
  | 'Globe'
  | 'Store'
  | 'GitBranch'
  | 'Wallet'
  | 'ArrowDownToLine'
  | 'IndianRupee'
  | 'Receipt'
  | 'TrendingUp'
  | 'ShieldCheck'
  | 'Crown'
  | 'Sliders'
  | 'Bell'
  | 'Megaphone'
  | 'LifeBuoy'
  | 'Eye'
  | 'FileText'
  | 'HardDrive'
  | 'DatabaseBackup'
  | 'KeyRound'
  | 'Settings';

export interface OwnerNavItem {
  label: string;
  href: string;
  icon: OwnerNavIconKey;
  badgeKey?: 'pendingRecharges' | 'openTickets' | 'unreadNotifications' | 'recoveryRequests';
}

export interface OwnerNavSection {
  title: string;
  items: OwnerNavItem[];
}

export const OWNER_SIDEBAR_SECTIONS: OwnerNavSection[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Dashboard', href: '/owner/dashboard', icon: 'LayoutDashboard' },
      { label: 'Analytics', href: '/owner/analytics', icon: 'BarChart3' },
    ],
  },
  {
    title: 'PLATFORM MANAGEMENT',
    items: [
      { label: 'Admin Management', href: '/owner/admins', icon: 'Users' },
      { label: 'Sub-admin Overview', href: '/owner/sub-admins', icon: 'UserCog' },
      { label: 'School Management', href: '/owner/schools', icon: 'Building2' },
      { label: 'Global Students', href: '/owner/students', icon: 'GraduationCap' },
      { label: 'Global ID Cards', href: '/owner/id-cards', icon: 'CreditCard' },
      { label: 'Global Orders', href: '/owner/orders', icon: 'ClipboardList' },
    ],
  },
  {
    title: 'DESIGN STUDIO',
    items: [
      { label: 'Global ID Card Designer', href: '/owner/designer', icon: 'Palette' },
      { label: 'Template Library', href: '/owner/templates', icon: 'Layers' },
      { label: 'Published Templates', href: '/owner/templates/published', icon: 'Globe' },
      { label: 'Template Marketplace', href: '/owner/templates/marketplace', icon: 'Store' },
      { label: 'Template Versions', href: '/owner/templates/versions', icon: 'GitBranch' },
    ],
  },
  {
    title: 'FINANCE',
    items: [
      { label: 'Wallet Management', href: '/owner/wallet', icon: 'Wallet' },
      {
        label: 'Recharge Requests',
        href: '/owner/payments/recharges',
        icon: 'ArrowDownToLine',
        badgeKey: 'pendingRecharges',
      },
      { label: 'Payments', href: '/owner/payments', icon: 'IndianRupee' },
      { label: 'Transactions', href: '/owner/transactions', icon: 'Receipt' },
      { label: 'Revenue Reports', href: '/owner/reports', icon: 'TrendingUp' },
    ],
  },
  {
    title: 'CONTROL CENTER',
    items: [
      { label: 'Access & Permissions', href: '/owner/permissions', icon: 'ShieldCheck' },
      { label: 'Subscription Plans', href: '/owner/plans', icon: 'Crown' },
      { label: 'Feature Controls', href: '/owner/features', icon: 'Sliders' },
      {
        label: 'Notifications',
        href: '/owner/notifications',
        icon: 'Bell',
        badgeKey: 'unreadNotifications',
      },
      { label: 'Announcements', href: '/owner/announcements', icon: 'Megaphone' },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      {
        label: 'Support Tickets',
        href: '/owner/support',
        icon: 'LifeBuoy',
        badgeKey: 'openTickets',
      },
      { label: 'Secure Support Mode', href: '/owner/support-mode', icon: 'Eye' },
      { label: 'Security & Audit Logs', href: '/owner/security', icon: 'FileText' },
      { label: 'Storage Management', href: '/owner/storage', icon: 'HardDrive' },
      { label: 'Backup & Recovery', href: '/owner/backups', icon: 'DatabaseBackup' },
      {
        label: 'Owner Recovery',
        href: '/owner/recovery',
        icon: 'KeyRound',
        badgeKey: 'recoveryRequests',
      },
      { label: 'Platform Settings', href: '/owner/settings', icon: 'Settings' },
    ],
  },
];