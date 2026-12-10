'use client';

import React, { useState } from 'react';
import { Wallet, PlusCircle, MinusCircle } from 'lucide-react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useToast } from '@/components/ui/ToastProvider';
import { formatINR } from '@/lib/utils';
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

export default function OwnerWalletPage() {
  const admins = useWalletStore((s) => s.admins);
  const transactions = useWalletStore((s) => s.transactions);
  const adjustAdminWallet = useWalletStore((s) => s.adjustAdminWallet);
  const { toast } = useToast();

  const [modalMode, setModalMode] = useState<'credit' | 'debit' | null>(null);
  const [adminId, setAdminId] = useState(admins[0]?.id || '');
  const [amount, setAmount] = useState(1000);
  const [reason, setReason] = useState('');
  const [authorized, setAuthorized] = useState(false);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalMode) return;
    if (modalMode === 'debit' && !authorized) {
      toast('Authorization Required', {
        description: 'Confirm authorization checkbox before deducting an Admin wallet.',
        variant: 'warning',
      });
      return;
    }
    const res = await adjustAdminWallet(
      adminId,
      modalMode,
      Number(amount),
      reason.trim() || (modalMode === 'credit' ? 'Manual Owner Credit' : 'Authorized Adjustment'),
      'Platform Owner'
    );
    if (!res.success) {
      toast('Adjustment Failed', { description: res.error, variant: 'error' });
      return;
    }
    toast(modalMode === 'credit' ? 'Wallet Credited' : 'Wallet Deducted', {
      description: `${formatINR(amount)} recorded in the immutable wallet ledger.`,
      variant: 'success',
    });
    setModalMode(null);
    setReason('');
    setAuthorized(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Wallet Ledger"
        description="Credit or deduct Admin wallets with reason & authorization, and inspect every transaction."
        actions={
          <>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalMode('credit');
                setAmount(1000);
              }}
            >
              <PlusCircle className="h-4 w-4" />
              Add Balance
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setModalMode('debit');
                setAmount(500);
              }}
            >
              <MinusCircle className="h-4 w-4 text-red-600" />
              Deduct Balance
            </Button>
          </>
        }
      />

      {/* Admin Wallets Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {admins.map((adm) => (
          <Card key={adm.id} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700 truncate">{adm.name}</p>
              <Wallet className="h-4 w-4 text-brand-600" />
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">{formatINR(adm.walletBalance)}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Recharged: {formatINR(adm.totalRecharge)} • Used: {formatINR(adm.totalUsed)}
            </p>
          </Card>
        ))}
      </div>

      {/* Immutable Ledger Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">All Wallet Transactions</h2>
          <Badge variant="info">{transactions.length} ledger entries</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Credit</th>
                <th className="px-4 py-3">Debit</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">{txn.id}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{txn.date}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{txn.adminName}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{txn.description}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-emerald-700">
                    {txn.credit > 0 ? `+${formatINR(txn.credit)}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-red-600">
                    {txn.debit > 0 ? `-${formatINR(txn.debit)}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-slate-900">
                    {formatINR(txn.balanceAfter)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusBadgeVariant(txn.status)}>{txn.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        title={modalMode === 'credit' ? 'Add Admin Wallet Balance' : 'Deduct Admin Wallet Balance'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <div>
            <FieldLabel required>Select Admin</FieldLabel>
            <select
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              className={inputClass}
            >
              {admins.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({formatINR(a.walletBalance)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel required>Amount (INR)</FieldLabel>
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel required>Reason / Audit Note</FieldLabel>
            <input
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputClass}
              placeholder={
                modalMode === 'credit'
                  ? 'e.g., Bank transfer verified #NEFT8821'
                  : 'e.g., Chargeback adjustment or duplicate credit reversal'
              }
            />
          </div>
          {modalMode === 'debit' && (
            <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={authorized}
                onChange={(e) => setAuthorized(e.target.checked)}
                className="mt-0.5 rounded border-amber-400 text-brand-600"
              />
              <span>
                I confirm I am authorized to deduct funds from this Admin wallet and log this action
                in the immutable audit trail.
              </span>
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" variant={modalMode === 'credit' ? 'primary' : 'danger'}>
              {modalMode === 'credit' ? 'Credit Wallet' : 'Confirm Deduction'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
