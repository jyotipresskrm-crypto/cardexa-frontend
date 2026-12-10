'use client';

import React, { useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { ModulePermission, SubAdminPermissions } from '@/types';
import { useWalletStore } from '@/stores/useWalletStore';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { DEFAULT_SUB_ADMIN_PERMISSIONS } from '@/services/api/mockData';
import { useToast } from '@/components/ui/ToastProvider';
import {
  Badge,
  Button,
  Card,
  FieldLabel,
  Modal,
  PageHeader,
  inputClass,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

const MODULES: { key: keyof Pick<SubAdminPermissions, 'schools' | 'students' | 'designer' | 'orders' | 'printCenter' | 'reports'>; label: string }[] = [
  { key: 'schools', label: 'Schools' },
  { key: 'students', label: 'Students' },
  { key: 'designer', label: 'ID Card Designer' },
  { key: 'orders', label: 'Orders' },
  { key: 'printCenter', label: 'Print Center' },
  { key: 'reports', label: 'Reports' },
];

export default function AdminSubAdminsPage() {
  const activeAdminId = useActiveAdminId();
  const admins = useWalletStore((s) => s.admins);
  const subAdmins = useWalletStore((s) => s.subAdmins);
  const createSubAdmin = useWalletStore((s) => s.createSubAdmin);
  const updateSubAdminPermissions = useWalletStore((s) => s.updateSubAdminPermissions);
  const toggleSubAdminStatus = useWalletStore((s) => s.toggleSubAdminStatus);
  const { toast } = useToast();

  const activeAdmin = admins.find((a) => a.id === activeAdminId);
  const mySubAdmins = activeAdminId ? subAdmins.filter((s) => s.adminId === activeAdminId) : [];
  const [selectedId, setSelectedId] = useState<string>(mySubAdmins[0]?.id || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', mobile: '' });

  const selected = mySubAdmins.find((s) => s.id === selectedId) || mySubAdmins[0];

  const toggleCrud = (
    moduleKey: (typeof MODULES)[number]['key'],
    action: keyof ModulePermission
  ) => {
    if (!selected) return;
    const next: SubAdminPermissions = {
      ...selected.permissions,
      [moduleKey]: {
        ...selected.permissions[moduleKey],
        [action]: !selected.permissions[moduleKey][action],
      },
    };
    updateSubAdminPermissions(selected.id, next);
    toast('Permission Updated', { variant: 'info' });
  };

  const toggleFlag = (
    flag: 'approveData' | 'viewWalletBalance' | 'manageSchoolForms'
  ) => {
    if (!selected) return;
    updateSubAdminPermissions(selected.id, {
      ...selected.permissions,
      [flag]: !selected.permissions[flag],
    });
    toast('Permission Updated', { variant: 'info' });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAdminId) return;
    const created = await createSubAdmin({
      adminId: activeAdminId,
      adminName: activeAdmin?.name || 'Admin',
      name: form.name,
      email: form.email,
      mobile: form.mobile,
      status: 'Active',
      permissions: DEFAULT_SUB_ADMIN_PERMISSIONS,
    });
    setSelectedId(created.id);
    setForm({ name: '', email: '', mobile: '' });
    setModalOpen(false);
    toast('Sub-Admin Created', { variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sub-Admin & Permission Matrix"
        description="Create operator sub-accounts and toggle module-level permissions individually."
        actions={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Sub-Admin
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4 p-4 space-y-2 h-fit">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2 pb-1">
            Your Operators ({mySubAdmins.length})
          </h2>
          {mySubAdmins.map((sub) => (
            <div
              key={sub.id}
              className={`rounded-xl border p-3 transition ${
                selected?.id === sub.id
                  ? 'border-brand-500 bg-brand-50/70'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedId(sub.id)}
                className="w-full text-left cursor-pointer"
                aria-label={`Select operator ${sub.name}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{sub.name}</p>
                  <Badge variant={statusBadgeVariant(sub.status)}>{sub.status}</Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{sub.email}</p>
              </button>
              <div className="mt-2 flex justify-end">
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    toggleSubAdminStatus(sub.id);
                    toast('Operator Status Toggled', { variant: 'info' });
                  }}
                >
                  {sub.status === 'Active' ? 'Suspend' : 'Activate'}
                </Button>
              </div>
            </div>
          ))}
        </Card>

        {selected && (
          <Card className="lg:col-span-8 p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  Permissions for {selected.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Sub-admins can never access Owner controls or unauthorized wallet deductions.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Module</th>
                    <th className="px-4 py-2.5 text-center">View</th>
                    <th className="px-4 py-2.5 text-center">Add</th>
                    <th className="px-4 py-2.5 text-center">Edit</th>
                    <th className="px-4 py-2.5 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MODULES.map((mod) => (
                    <tr key={mod.key}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{mod.label}</td>
                      {(['view', 'add', 'edit', 'delete'] as const).map((action) => {
                        const disabled = mod.key === 'reports' && action !== 'view';
                        return (
                          <td key={action} className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              disabled={disabled}
                              checked={selected.permissions[mod.key][action]}
                              onChange={() => toggleCrud(mod.key, action)}
                              className="h-4 w-4 rounded border-slate-300 text-brand-600 disabled:opacity-30 cursor-pointer"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-slate-100">
              {[
                { key: 'approveData' as const, label: 'Approve Student Data' },
                { key: 'viewWalletBalance' as const, label: 'View Wallet Balance' },
                { key: 'manageSchoolForms' as const, label: 'Manage School Forms' },
              ].map((flag) => (
                <label
                  key={flag.key}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-800 cursor-pointer hover:bg-slate-50"
                >
                  <span>{flag.label}</span>
                  <input
                    type="checkbox"
                    checked={selected.permissions[flag.key]}
                    onChange={() => toggleFlag(flag.key)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600"
                  />
                </label>
              ))}
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Sub-Admin Operator"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <FieldLabel required>Operator Name</FieldLabel>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder="e.g., Rohit Verma"
            />
          </div>
          <div>
            <FieldLabel required>Email</FieldLabel>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel required>Mobile</FieldLabel>
            <input
              required
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Sub-Admin
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
