'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  Building2,
  GraduationCap,
  CreditCard,
  ClipboardList,
  Wallet,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useOrderStore } from '@/stores/useOrderStore';
import { useSystemStore } from '@/stores/useSystemStore';
import { MONTHLY_ANALYTICS } from '@/services/api/mockData';
import { formatINR } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastProvider';
import { BarChartCard, LineChartCard } from '@/components/charts/AnalyticsCharts';
import {
  Badge,
  Button,
  Card,
  PageHeader,
  StatCard,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

export default function OwnerDashboardPage() {
  const admins = useWalletStore((s) => s.admins);
  const rechargeRequests = useWalletStore((s) => s.rechargeRequests);
  const processRechargeRequest = useWalletStore((s) => s.processRechargeRequest);
  const schools = useSchoolStore((s) => s.schools);
  const students = useStudentStore((s) => s.students);
  const orders = useOrderStore((s) => s.orders);
  const auditLogs = useSystemStore((s) => s.auditLogs);
  const { toast } = useToast();

  const activeAdmins = admins.filter((a) => a.status === 'Active').length;
  const totalWalletBalance = admins.reduce((sum, a) => sum + a.walletBalance, 0);
  const totalRevenue = admins.reduce((sum, a) => sum + a.totalRecharge, 0);
  const pendingRecharges = rechargeRequests.filter((r) => r.status === 'Pending');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Owner Overview"
        description="Real-time operational analytics across all printing presses, schools, wallets, and orders."
        actions={
          <>
            <Link
              href="/owner/admins"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Manage Admins
            </Link>
            <Link
              href="/owner/wallet"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Manage Wallets
            </Link>
          </>
        }
      />

      {/* 8 Owner KPI Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Admins"
          value={admins.length}
          trend="+14%"
          subtext="Registered presses"
          icon={<Users className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Active Admins"
          value={activeAdmins}
          subtext={`${admins.length - activeAdmins} pending/suspended`}
          icon={<UserCheck className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Total Schools"
          value={schools.length}
          trend="+18%"
          subtext="Onboarded campuses"
          icon={<Building2 className="h-5 w-5" />}
          accent="violet"
        />
        <StatCard
          label="Total Students"
          value={students.length}
          subtext="Verified & pending"
          icon={<GraduationCap className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Total ID Cards"
          value={students.filter((s) => s.status !== 'Rejected').length}
          subtext="CR80 cards generated"
          icon={<CreditCard className="h-5 w-5" />}
          accent="slate"
        />
        <StatCard
          label="Total Orders"
          value={orders.length}
          subtext="Across all presses"
          icon={<ClipboardList className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Total Wallet Balance"
          value={formatINR(totalWalletBalance)}
          subtext="Aggregate across admins"
          icon={<Wallet className="h-5 w-5" />}
          accent="violet"
        />
        <StatCard
          label="Total Revenue"
          value={formatINR(totalRevenue)}
          trend="+23%"
          subtext="Total wallet recharges"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="emerald"
        />
      </div>

      {/* 3 Analytics Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <LineChartCard
          title="Platform Revenue (INR)"
          subtitle="Monthly recharge inflows"
          data={MONTHLY_ANALYTICS.map((m) => ({ label: m.month, value: m.revenue }))}
          stroke="#4F46E5"
          valuePrefix="₹"
        />
        <LineChartCard
          title="Student Growth"
          subtitle="New student entries per month"
          data={MONTHLY_ANALYTICS.map((m) => ({ label: m.month, value: m.students }))}
          stroke="#7C3AED"
        />
        <BarChartCard
          title="Monthly ID Card Generation"
          subtitle="CR80 cards imposed & printed"
          data={MONTHLY_ANALYTICS.map((m) => ({ label: m.month, value: m.cards }))}
          color="#0F172A"
        />
      </div>

      {/* Pending Recharge Requests + Recent Admin Registrations */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pending Recharge Requests</h2>
              <p className="text-xs text-slate-500">Pending top-up approvals queue</p>
            </div>
            <Link href="/owner/payments" className="text-xs font-semibold text-brand-600 inline-flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {pendingRecharges.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No pending recharge requests.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingRecharges.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {req.adminName} — <span className="text-brand-700">{formatINR(req.amount)}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {req.method} • Ref: {req.referenceId}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="xs"
                      variant="success"
                      onClick={() => {
                        processRechargeRequest(req.id, 'Approved', 'Platform Owner');
                        toast('Recharge Approved', { description: `Credited ${formatINR(req.amount)} to ${req.adminName}.`, variant: 'success' });
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        processRechargeRequest(req.id, 'Rejected', 'Platform Owner');
                        toast('Recharge Rejected', { variant: 'warning' });
                      }}
                    >
                      <XCircle className="h-3.5 w-3.5 text-red-500" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recent Admin Registrations</h2>
              <p className="text-xs text-slate-500">Latest printing press accounts</p>
            </div>
            <Link href="/owner/admins" className="text-xs font-semibold text-brand-600 inline-flex items-center gap-1">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {admins.slice(0, 4).map((adm) => (
              <div
                key={adm.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{adm.name}</p>
                  <p className="text-xs text-slate-500">
                    {adm.pressName} • {adm.assignedSchoolsCount} schools
                  </p>
                </div>
                <Badge variant={statusBadgeVariant(adm.status)}>{adm.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Printing Orders & System Activity */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Recent Printing Orders</h2>
            <Link href="/owner/orders" className="text-xs font-semibold text-brand-600">
              All Orders
            </Link>
          </div>
          <div className="space-y-2.5">
            {orders.slice(0, 4).map((ord) => (
              <div key={ord.id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-none last:pb-0">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {ord.orderNumber} — {ord.schoolName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {ord.totalCards} cards • {ord.orderDate}
                  </p>
                </div>
                <Badge variant={statusBadgeVariant(ord.status)}>{ord.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Recent System Activity</h2>
            <Link href="/owner/settings" className="text-xs font-semibold text-brand-600">
              Activity History
            </Link>
          </div>
          <div className="space-y-2.5">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-start justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-none">
                <div>
                  <p className="font-semibold text-slate-800">{log.action}</p>
                  <p className="text-slate-500">
                    {log.actor} • {log.resource}
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
