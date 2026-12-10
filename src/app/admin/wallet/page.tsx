'use client';

import React, { useState } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Plus,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { RechargeRequest } from '@/types';
import { useWalletStore } from '@/stores/useWalletStore';
import { useSystemStore } from '@/stores/useSystemStore';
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
  StatCard,
  inputClass,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

const METHODS: RechargeRequest['method'][] = [
  'UPI',
  'Google Pay',
  'PhonePe',
  'Razorpay',
  'Bank Transfer',
];

export default function AdminWalletPage() {
  const activeAdminId = useActiveAdminId();
  const admins = useWalletStore((s) => s.admins);
  const transactions = useWalletStore((s) => s.transactions);
  const rechargeRequests = useWalletStore((s) => s.rechargeRequests);
  const createRechargeRequest = useWalletStore((s) => s.createRechargeRequest);
  const settings = useSystemStore((s) => s.settings);
  const { toast } = useToast();

  const activeAdmin = admins.find((a) => a.id === activeAdminId);
  const myTransactions = activeAdmin
    ? transactions.filter((t) => t.adminId === activeAdmin.id)
    : [];
  const myRecharges = activeAdmin
    ? rechargeRequests.filter((r) => r.adminId === activeAdmin.id)
    : [];

  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [amount, setAmount] = useState(2000);
  const [method, setMethod] = useState<RechargeRequest['method']>('UPI');
  const [refId, setRefId] = useState('');

  if (!activeAdmin) {
    return (
      <EmptyState
        title="Admin Account Not Found"
        description="Your wallet account could not be loaded. Please sign in again."
      />
    );
  }

  const handleRechargeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount < 100) {
      toast('Minimum Recharge is ₹100', { variant: 'warning' });
      return;
    }
    const req = await createRechargeRequest({
      adminId: activeAdmin.id,
      amount: Number(amount),
      method,
      referenceId: refId.trim() || `REF-${Date.now().toString().slice(-6)}`,
    });
    toast('Wallet Recharge Request Submitted', {
      description: `${req.id} (${formatINR(req.amount)} via ${method}) is now pending Owner approval.`,
      variant: 'info',
    });
    setRechargeOpen(false);
    setRefId('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wallet & Billing"
        description={`Transparent ₹${settings.walletChargePerNewStudent} per new student submission. Editing, photo updates, and reprints are always FREE.`}
        actions={
          <Button variant="primary" onClick={() => setRechargeOpen(true)}>
            <Plus className="h-4 w-4" />
            Recharge Wallet
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current Balance"
          value={formatINR(activeAdmin.walletBalance)}
          subtext="Available for new IDs"
          icon={<Wallet className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Total Recharge"
          value={formatINR(activeAdmin.totalRecharge)}
          subtext="Approved credits"
          icon={<ArrowDownLeft className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Total Used"
          value={formatINR(activeAdmin.totalUsed)}
          subtext="New student entries"
          icon={<ArrowUpRight className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Total Transactions"
          value={myTransactions.length}
          subtext="Immutable ledger entries"
          icon={<Receipt className="h-5 w-5" />}
          accent="violet"
        />
      </div>

      <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4 text-xs text-brand-900 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
        <div>
          <strong>Wallet Charging Policy:</strong> ₹{settings.walletChargePerNewStudent} is deducted
          exactly once when a unique new student ID is submitted. Editing existing records,
          re-uploading photographs, rejecting/reopening, or reprinting existing IDs incurs{' '}
          <strong>₹0</strong>.
        </div>
      </div>

      {/* Wallet Transactions Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Wallet Transaction History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Credit</th>
                <th className="px-4 py-3">Debit</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {myTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-800">{txn.id}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{txn.date}</td>
                  <td className="px-4 py-3 text-slate-700">{txn.description}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">
                    {txn.credit > 0 ? `+${formatINR(txn.credit)}` : '—'}
                  </td>
                  <td className="px-4 py-3 font-semibold text-red-600">
                    {txn.debit > 0 ? `-${formatINR(txn.debit)}` : '—'}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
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

      {/* Recharge Request History */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Recharge Requests</h2>
          <Badge variant="warning">Manual & UPI Top-Ups</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Request ID</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {myRecharges.map((req) => (
                <tr key={req.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-slate-800">{req.id}</td>
                  <td className="px-4 py-3 text-slate-700">{req.method}</td>
                  <td className="px-4 py-3 font-mono text-slate-600">{req.referenceId}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{formatINR(req.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recharge Request Modal */}
      <Modal
        open={rechargeOpen}
        onClose={() => setRechargeOpen(false)}
        title="Request Wallet Recharge"
        description="Submit a wallet top-up request for Owner review and credit approval."
      >
        <form onSubmit={handleRechargeSubmit} className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Top-Up Review:</strong> Submitting creates a Pending request that the Owner
              can verify and approve in <strong>Owner → Payments</strong>.
            </span>
          </div>

          <div>
            <FieldLabel required>Recharge Amount (INR)</FieldLabel>
            <input
              type="number"
              min={100}
              step={100}
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className={inputClass}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[500, 1000, 2000, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  +{formatINR(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel required>Payment Method</FieldLabel>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`rounded-xl border py-2 px-2 text-xs font-semibold transition ${
                    method === m
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800 mb-1">Payment Instructions ({method})</p>
            <p>
              UPI ID: <span className="font-mono font-semibold">cardexa.press@icici</span> • Account:
              CARDEXA Printing Solutions
            </p>
          </div>

          <div>
            <FieldLabel>Transaction / UTR Reference</FieldLabel>
            <input
              value={refId}
              onChange={(e) => setRefId(e.target.value)}
              className={inputClass}
              placeholder="e.g., UPI-REF-123456"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setRechargeOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Recharge Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
