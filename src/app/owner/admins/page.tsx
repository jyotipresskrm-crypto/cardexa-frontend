'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Search, Eye, Edit2, Power, Trash2 } from 'lucide-react';
import { AdminAccount } from '@/types';
import { useWalletStore } from '@/stores/useWalletStore';
import { useToast } from '@/components/ui/ToastProvider';
import { formatINR, getInitials } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  FieldLabel,
  Modal,
  PageHeader,
  inputClass,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

/**
 * STRICT UI RULE (Section 7):
 * Wallet Balance appears in EXACTLY ONE column per Admin row.
 * Never duplicate wallet balance under Actions or in a second column within the same row.
 */
export default function OwnerAdminsPage() {
  const admins = useWalletStore((s) => s.admins);
  const createAdmin = useWalletStore((s) => s.createAdmin);
  const updateAdmin = useWalletStore((s) => s.updateAdmin);
  const toggleAdminStatus = useWalletStore((s) => s.toggleAdminStatus);
  const deleteAdmin = useWalletStore((s) => s.deleteAdmin);
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAccount | null>(null);
  const [viewing, setViewing] = useState<AdminAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminAccount | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    roleTitle: 'Platform Admin',
    pressName: '',
    status: 'Active' as AdminAccount['status'],
    walletBalance: 0,
  });

  const filtered = useMemo(() => {
    return admins.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (
        search &&
        !`${a.name} ${a.email} ${a.mobile} ${a.pressName}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [admins, search, statusFilter]);

  const totalWalletAggregate = admins.reduce((sum, a) => sum + a.walletBalance, 0);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      email: '',
      mobile: '',
      roleTitle: 'Platform Admin',
      pressName: '',
      status: 'Active',
      walletBalance: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (adm: AdminAccount) => {
    setEditing(adm);
    setForm({
      name: adm.name,
      email: adm.email,
      mobile: adm.mobile,
      roleTitle: adm.roleTitle,
      pressName: adm.pressName,
      status: adm.status,
      walletBalance: adm.walletBalance,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateAdmin(editing.id, {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        roleTitle: form.roleTitle,
        pressName: form.pressName,
        status: form.status,
      });
      toast('Admin Account Updated', { variant: 'success' });
    } else {
      createAdmin(form);
      toast('Admin Account Created', {
        description: `${form.name} has been provisioned on CARDEXA.`,
        variant: 'success',
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Management"
        description={`Manage printing press Admin accounts. Aggregate Wallet Balance across all admins: ${formatINR(totalWalletAggregate)}.`}
        actions={
          <Button variant="primary" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Admin
          </Button>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search admin name, email, mobile, or printing press..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputClass} sm:w-44`}
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Schools</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Wallet</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((adm) => {
                const initials = getInitials(adm.name, 'AD');
                return (
                  <tr key={adm.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800 shrink-0">
                          {initials}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{adm.name}</p>
                          <p className="text-xs text-slate-500">{adm.pressName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{adm.email}</p>
                      <p className="text-slate-500">{adm.mobile}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                      {adm.roleTitle}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-900">
                      {adm.assignedSchoolsCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={statusBadgeVariant(adm.status)}>{adm.status}</Badge>
                    </td>
                    {/* SINGLE WALLET BALANCE LOCATION PER ROW */}
                    <td className="px-4 py-3.5 text-sm font-bold text-slate-900 whitespace-nowrap">
                      {formatINR(adm.walletBalance)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button size="xs" variant="ghost" onClick={() => setViewing(adm)}>
                          <Eye className="h-3.5 w-3.5" /> View
                        </Button>
                        <Button size="xs" variant="ghost" onClick={() => openEdit(adm)}>
                          <Edit2 className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            toggleAdminStatus(adm.id);
                            toast(
                              adm.status === 'Active' ? 'Admin Suspended' : 'Admin Activated',
                              { variant: 'info' }
                            );
                          }}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {adm.status === 'Active' ? 'Suspend' : 'Activate'}
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(adm)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Admin Account' : 'Create Admin Account'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel required>Full Name</FieldLabel>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel required>Printing Press Name</FieldLabel>
              <input
                required
                value={form.pressName}
                onChange={(e) => setForm({ ...form, pressName: e.target.value })}
                className={inputClass}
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
            <div>
              <FieldLabel>Role Title</FieldLabel>
              <select
                value={form.roleTitle}
                onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                className={inputClass}
              >
                <option value="Platform Admin">Platform Admin</option>
                <option value="Operations Admin">Operations Admin</option>
                <option value="Design Admin">Design Admin</option>
                <option value="Regional Admin">Regional Admin</option>
              </select>
            </div>
            <div>
              <FieldLabel>Status</FieldLabel>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as AdminAccount['status'] })
                }
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
          {!editing && (
            <div>
              <FieldLabel>Initial Opening Wallet Balance (INR)</FieldLabel>
              <input
                type="number"
                min={0}
                value={form.walletBalance}
                onChange={(e) => setForm({ ...form, walletBalance: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editing ? 'Save Changes' : 'Create Admin'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? viewing.name : 'Admin Details'}
      >
        {viewing && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <span className="text-slate-400 block">Press</span>
                <span className="font-semibold text-slate-900">{viewing.pressName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Role</span>
                <span className="font-semibold text-slate-900">{viewing.roleTitle}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="font-medium text-slate-800">{viewing.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Mobile</span>
                <span className="font-medium text-slate-800">{viewing.mobile}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Wallet Balance</span>
                <span className="font-bold text-brand-700">{formatINR(viewing.walletBalance)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Assigned Schools</span>
                <span className="font-semibold text-slate-900">{viewing.assignedSchoolsCount}</span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Created on {viewing.createdAt} • Last active: {viewing.lastActive}
            </p>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation with Data Retention Rule */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAdmin(deleteTarget.id);
            toast('Admin Account Removed', {
              description: 'Historical wallet ledger entries remain archived for audit compliance.',
              variant: 'warning',
            });
          }
        }}
        title="Delete Admin Account"
        description={`Deleting ${deleteTarget?.name} revokes dashboard access immediately. Per financial data-retention rules, historical wallet transactions and audit logs remain preserved in the immutable ledger.`}
        confirmLabel="Delete Account"
      />
    </div>
  );
}
