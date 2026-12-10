'use client';

import React, { useMemo, useState } from 'react';
import { Download, Printer, GraduationCap, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { useStudentStore } from '@/stores/useStudentStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useWalletStore } from '@/stores/useWalletStore';
import { useOrderStore } from '@/stores/useOrderStore';
import { MONTHLY_ANALYTICS } from '@/services/api/mockData';
import { exportToCSV, formatINR } from '@/lib/utils';
import { BarChartCard, LineChartCard } from '@/components/charts/AnalyticsCharts';
import { Button, Card, PageHeader, StatCard, inputClass } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/ToastProvider';

export function ReportsModule({ adminScopeId }: { adminScopeId?: string }) {
  const students = useStudentStore((s) => s.students);
  const schools = useSchoolStore((s) => s.schools);
  const admins = useWalletStore((s) => s.admins);
  const transactions = useWalletStore((s) => s.transactions);
  const orders = useOrderStore((s) => s.orders);
  const { toast } = useToast();
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [adminFilter, setAdminFilter] = useState(adminScopeId || 'all');

  const scopedStudents = useMemo(() => {
    return students.filter((s) => {
      if (adminFilter !== 'all' && s.adminId !== adminFilter) return false;
      if (schoolFilter !== 'all' && s.schoolId !== schoolFilter) return false;
      return true;
    });
  }, [adminFilter, schoolFilter, students]);

  const approvedCount = scopedStudents.filter((s) => s.status === 'Approved').length;
  const pendingCount = scopedStudents.filter((s) => s.status === 'Pending Approval').length;
  const printedCount = scopedStudents.filter((s) => s.printStatus === 'Printed').length;
  const walletUsed = transactions
    .filter((t) => (adminFilter === 'all' ? true : t.adminId === adminFilter))
    .reduce((sum, t) => sum + t.debit, 0);

  const bySchool = useMemo(() => {
    const scopedSchools = schools.filter((s) =>
      adminFilter === 'all' ? true : s.adminId === adminFilter
    );
    return scopedSchools.map((sch) => {
      const list = students.filter((st) => st.schoolId === sch.id);
      return {
        schoolName: sch.name,
        total: list.length,
        approved: list.filter((x) => x.status === 'Approved').length,
        pending: list.filter((x) => x.status === 'Pending Approval').length,
        printed: list.filter((x) => x.printStatus === 'Printed').length,
      };
    });
  }, [adminFilter, schools, students]);

  const handleExport = () => {
    exportToCSV('cardexa-report.csv', bySchool);
    toast('Report Exported', { description: 'Downloaded CSV summary report.', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Production metrics, student approval funnel, wallet usage, and school-wise breakdowns."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="primary" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print Report
            </Button>
          </>
        }
      />

      <Card className="no-print p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {!adminScopeId && (
            <select
              value={adminFilter}
              onChange={(e) => setAdminFilter(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Press Admins</option>
              {admins.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}
          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">All Schools</option>
            {schools
              .filter((s) => (adminFilter === 'all' ? true : s.adminId === adminFilter))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
          <div className="flex items-center text-xs text-slate-500 px-2">
            Orders tracked: <strong className="ml-1 text-slate-900">{orders.length}</strong>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Students" value={scopedStudents.length} icon={<GraduationCap className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Approved IDs" value={approvedCount} icon={<CheckCircle2 className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Pending Approval" value={pendingCount} icon={<Clock className="h-5 w-5" />} accent="amber" />
        <StatCard label="Wallet Used" value={formatINR(walletUsed)} subtext={`${printedCount} cards printed`} icon={<Wallet className="h-5 w-5" />} accent="violet" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChartCard
          title="Monthly ID Card Generation"
          subtitle="Cards generated across printing sessions"
          data={MONTHLY_ANALYTICS.map((m) => ({ label: m.month, value: m.cards }))}
          color="#4F46E5"
        />
        <LineChartCard
          title="Student Onboarding Growth"
          subtitle="Cumulative student submissions per month"
          data={MONTHLY_ANALYTICS.map((m) => ({ label: m.month, value: m.students }))}
          stroke="#7C3AED"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">School-Wise Production Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">School</th>
                <th className="px-5 py-3">Total Students</th>
                <th className="px-5 py-3">Approved</th>
                <th className="px-5 py-3">Pending</th>
                <th className="px-5 py-3">Printed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bySchool.map((row) => (
                <tr key={row.schoolName} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900 text-xs">{row.schoolName}</td>
                  <td className="px-5 py-3 text-xs text-slate-700">{row.total}</td>
                  <td className="px-5 py-3 text-xs text-emerald-700 font-semibold">{row.approved}</td>
                  <td className="px-5 py-3 text-xs text-amber-700 font-semibold">{row.pending}</td>
                  <td className="px-5 py-3 text-xs text-brand-700 font-semibold">{row.printed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
