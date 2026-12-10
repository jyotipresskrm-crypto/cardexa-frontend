'use client';

import React from 'react';
import Link from 'next/link';
import { Building2, GraduationCap, ClipboardList, ShieldCheck } from 'lucide-react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useOrderStore } from '@/stores/useOrderStore';
import { useAuth } from '@/services/auth/authContext';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { Badge, Card, EmptyState, PageHeader, StatCard } from '@/components/ui/Primitives';

export default function SubAdminDashboardPage() {
  const { user } = useAuth();
  const activeAdminId = useActiveAdminId();
  const subAdmins = useWalletStore((s) => s.subAdmins);
  const schools = useSchoolStore((s) => s.schools);
  const students = useStudentStore((s) => s.students);
  const orders = useOrderStore((s) => s.orders);
  const activeSub =
    subAdmins.find((s) => s.id === user?.id) ||
    subAdmins.find((s) => s.adminId === activeAdminId);

  if (!activeSub) {
    return (
      <EmptyState
        title="Sub-Admin Profile Not Found"
        description="Your operator profile could not be loaded. Please sign in again."
      />
    );
  }
  const mySchools = schools.filter((s) => s.adminId === activeSub.adminId);
  const myStudents = students.filter((s) => s.adminId === activeSub.adminId);
  const myOrders = orders.filter((o) => o.adminId === activeSub.adminId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Sub-Admin Workspace — ${activeSub.name}`}
        description={`Scoped under ${activeSub.adminName}. Your navigation and actions reflect your assigned permissions.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Accessible Schools" value={mySchools.length} icon={<Building2 className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Student Records" value={myStudents.length} icon={<GraduationCap className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Print Orders" value={myOrders.length} icon={<ClipboardList className="h-5 w-5" />} accent="amber" />
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            Your Assigned Permissions
          </h2>
          <Badge variant="info">Managed by {activeSub.adminName}</Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            { label: 'Schools View', ok: activeSub.permissions.schools.view, href: '/sub-admin/schools' },
            { label: 'Add / Edit Students', ok: activeSub.permissions.students.add || activeSub.permissions.students.edit, href: '/sub-admin/students' },
            { label: 'Approve Student Data', ok: activeSub.permissions.approveData, href: '/sub-admin/students' },
            { label: 'ID Card Designer', ok: activeSub.permissions.designer.view, href: '/sub-admin/designer' },
            { label: 'Print Center', ok: activeSub.permissions.printCenter.view, href: '/sub-admin/print-center' },
            { label: 'View Reports', ok: activeSub.permissions.reports.view, href: '/sub-admin/reports' },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.ok ? item.href : '/sub-admin/dashboard'}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 transition"
            >
              <span className="font-semibold text-slate-800">{item.label}</span>
              <Badge variant={item.ok ? 'success' : 'danger'}>
                {item.ok ? 'Allowed' : 'Restricted'}
              </Badge>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
