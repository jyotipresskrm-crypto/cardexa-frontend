'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  GraduationCap,
  ClipboardList,
  Wallet,
  Palette,
  Printer,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useOrderStore } from '@/stores/useOrderStore';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { formatINR } from '@/lib/utils';
import { Badge, Card, EmptyState, PageHeader, StatCard, statusBadgeVariant } from '@/components/ui/Primitives';

export default function AdminDashboardPage() {
  const activeAdminId = useActiveAdminId();
  const admins = useWalletStore((s) => s.admins);
  const schools = useSchoolStore((s) => s.schools);
  const students = useStudentStore((s) => s.students);
  const orders = useOrderStore((s) => s.orders);
  const activeAdmin = admins.find((a) => a.id === activeAdminId);

  if (!activeAdmin) {
    return (
      <EmptyState
        title="Admin Account Not Found"
        description="Your active printing press profile could not be loaded. Please sign in again."
      />
    );
  }
  const mySchools = schools.filter((s) => s.adminId === activeAdmin.id);
  const myStudents = students.filter((s) => s.adminId === activeAdmin.id);
  const myOrders = orders.filter((o) => o.adminId === activeAdmin.id);
  const pendingApproval = myStudents.filter((s) => s.status === 'Pending Approval');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${activeAdmin.name}`}
        description={`${activeAdmin.pressName} — Manage schools, approve student IDs, and print CR80 sheets.`}
        actions={
          <>
            <Link
              href="/admin/designer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Palette className="h-4 w-4 text-brand-600" />
              ID Card Designer
            </Link>
            <Link
              href="/admin/print-center"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Printer className="h-4 w-4" />
              Open Print Center
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Wallet Balance"
          value={formatINR(activeAdmin.walletBalance)}
          subtext="₹2 per new student ID"
          icon={<Wallet className="h-5 w-5" />}
          accent="violet"
        />
        <StatCard
          label="Assigned Schools"
          value={mySchools.length}
          subtext="Active data-entry portals"
          icon={<Building2 className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Total Students"
          value={myStudents.length}
          subtext={`${pendingApproval.length} pending approval`}
          icon={<GraduationCap className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Printing Orders"
          value={myOrders.length}
          subtext="Active & completed jobs"
          icon={<ClipboardList className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              Recent Student Submissions
            </h2>
            <Link href="/admin/students" className="text-xs font-semibold text-brand-600 inline-flex items-center gap-1">
              Manage Students <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {myStudents.slice(0, 5).map((stu) => {
              const sch = schools.find((s) => s.id === stu.schoolId);
              return (
                <Link
                  key={stu.id}
                  href={`/admin/students/${stu.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 hover:bg-slate-100/70 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={stu.photoUrl}
                      alt={stu.studentName}
                      className="h-9 w-8 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {stu.studentName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {sch?.name} • {stu.className}-{stu.section}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusBadgeVariant(stu.status)}>{stu.status}</Badge>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Recent Printing Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand-600 inline-flex items-center gap-1">
              All Orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {myOrders.map((ord) => (
              <Link
                key={ord.id}
                href={`/admin/orders/${ord.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3 hover:bg-slate-100/70 transition"
              >
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {ord.orderNumber} — {ord.schoolName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {ord.totalCards} cards • {ord.templateName}
                  </p>
                </div>
                <Badge variant={statusBadgeVariant(ord.status)}>{ord.status}</Badge>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
