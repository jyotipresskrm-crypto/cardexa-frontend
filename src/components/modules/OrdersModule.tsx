'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Printer, ClipboardList } from 'lucide-react';
import { OrderStatus, PrintMode } from '@/types';
import { useOrderStore } from '@/stores/useOrderStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { useToast } from '@/components/ui/ToastProvider';
import { formatINR } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  inputClass,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

const ORDER_STATUSES: OrderStatus[] = [
  'Draft',
  'Pending Approval',
  'Approved',
  'Ready to Print',
  'Printing',
  'Completed',
  'Cancelled',
];

export function OrdersModule({
  basePath,
  adminScopeId,
  canCreate = true,
}: {
  basePath: '/owner' | '/admin' | '/sub-admin';
  adminScopeId?: string;
  canCreate?: boolean;
}) {
  const activeAdminId = useActiveAdminId();
  const orders = useOrderStore((s) => s.orders);
  const createOrder = useOrderStore((s) => s.createOrder);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const schools = useSchoolStore((s) => s.schools);
  const students = useStudentStore((s) => s.students);
  const templates = useTemplateStore((s) => s.templates);
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const scopedSchools = adminScopeId
    ? schools.filter((s) => s.adminId === adminScopeId)
    : schools;

  const [form, setForm] = useState({
    schoolId: scopedSchools[0]?.id || '',
    templateId: templates[0]?.id || '',
    printMode: 'front_and_back' as PrintMode,
    notes: '',
  });

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (adminScopeId && o.adminId !== adminScopeId) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return true;
    });
  }, [adminScopeId, orders, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const schoolStudents = students.filter(
      (s) => s.schoolId === form.schoolId && s.status !== 'Rejected'
    );
    const selectedSchool = schools.find((s) => s.id === form.schoolId);
    const resolvedAdminId = adminScopeId || activeAdminId || selectedSchool?.adminId || '';
    if (!resolvedAdminId || !form.schoolId) {
      toast('Select a School', {
        description: 'Cannot create a print order without an assigned school and admin.',
        variant: 'error',
      });
      return;
    }
    const created = await createOrder({
      adminId: resolvedAdminId,
      schoolId: form.schoolId,
      templateId: form.templateId,
      studentIds: schoolStudents.map((s) => s.id),
      printMode: form.printMode,
      notes: form.notes,
    });
    toast('Printing Order Created', {
      description: `${created.orderNumber} queued with ${created.totalCards} cards.`,
      variant: 'success',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Printing Orders"
        description="Track batch printing jobs from Draft and Approval through CR80 A4 production."
        actions={
          canCreate ? (
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Print Order
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap gap-2">
        {['all', ...ORDER_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
              statusFilter === st
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st === 'all' ? 'All Orders' : st}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No printing orders"
              description="Create a printing order from approved school student records."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">School</th>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Cards</th>
                  <th className="px-4 py-3">Print Mode</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-700">
                      {ord.orderNumber}
                      <span className="block text-[11px] font-sans font-normal text-slate-400">
                        {ord.orderDate}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 text-xs">
                      {ord.schoolName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{ord.templateName}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-800">
                      {ord.totalCards}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 capitalize">
                      {ord.printMode.replace(/_/g, ' ')}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-900">
                      {formatINR(ord.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.status}
                        onChange={(e) => {
                          updateOrderStatus(ord.id, e.target.value as OrderStatus, 'Admin');
                          toast('Order Status Updated', { variant: 'info' });
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`${basePath}/print-center`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Printer className="h-3.5 w-3.5" /> Print
                        </Link>
                        {basePath === '/admin' && (
                          <Link
                            href={`/admin/orders/${ord.id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            <ClipboardList className="h-3.5 w-3.5" /> View
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Printing Order"
        description="Bundle eligible students from a school into a production print batch."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel required>School</FieldLabel>
            <select
              value={form.schoolId}
              onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
              className={inputClass}
            >
              {scopedSchools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel required>ID Card Template</FieldLabel>
            <select
              value={form.templateId}
              onChange={(e) => setForm({ ...form, templateId: e.target.value })}
              className={inputClass}
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel required>Print Mode</FieldLabel>
            <select
              value={form.printMode}
              onChange={(e) => setForm({ ...form, printMode: e.target.value as PrintMode })}
              className={inputClass}
            >
              <option value="front_and_back">Front + Back</option>
              <option value="front_only">Front Only</option>
              <option value="back_only">Back Only</option>
            </select>
          </div>
          <div>
            <FieldLabel>Production Notes</FieldLabel>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={inputClass}
              placeholder="e.g., Glossy PVC, slot punch, blue lanyards..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Order
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
