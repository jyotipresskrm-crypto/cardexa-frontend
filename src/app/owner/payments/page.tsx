'use client';

import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useToast } from '@/components/ui/ToastProvider';
import { formatINR } from '@/lib/utils';
import { Badge, Button, Card, PageHeader, statusBadgeVariant } from '@/components/ui/Primitives';

export default function OwnerPaymentsPage() {
  const rechargeRequests = useWalletStore((s) => s.rechargeRequests);
  const processRechargeRequest = useWalletStore((s) => s.processRechargeRequest);
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Recharge Requests"
        description="Review Admin wallet recharge requests across UPI, Google Pay, PhonePe, Razorpay, and Bank Transfer."
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>Manual Payment Verification:</strong> Verify the UPI or bank reference number
          before approving a wallet top-up credit for any printing press account.
        </span>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Request ID</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rechargeRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                    {req.id}
                    <span className="block text-[11px] font-sans font-normal text-slate-400">
                      {req.createdAt}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-900">{req.adminName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{req.method}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {req.referenceId}
                    {req.isDemo && (
                      <Badge variant="warning" className="ml-2">
                        Manual
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-slate-900">
                    {formatINR(req.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {req.status === 'Pending' ? (
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="xs"
                          variant="success"
                          onClick={() => {
                            processRechargeRequest(req.id, 'Approved', 'Platform Owner');
                            toast('Recharge Approved', {
                              description: `Credited ${formatINR(req.amount)} to ${req.adminName}.`,
                              variant: 'success',
                            });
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
                    ) : (
                      <span className="text-xs text-slate-400">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
