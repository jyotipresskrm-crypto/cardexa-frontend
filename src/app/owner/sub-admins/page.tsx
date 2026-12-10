'use client';

import React from 'react';
import { useWalletStore } from '@/stores/useWalletStore';
import { Badge, Button, Card, PageHeader, statusBadgeVariant } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/ToastProvider';

export default function OwnerSubAdminsPage() {
  const subAdmins = useWalletStore((s) => s.subAdmins);
  const toggleSubAdminStatus = useWalletStore((s) => s.toggleSubAdminStatus);
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Sub-Admins"
        description="Overview of all operator sub-accounts provisioned by printing press Admins."
      />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Sub-Admin</th>
                <th className="px-4 py-3">Parent Admin</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Approve Data</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subAdmins.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900 text-xs">{sub.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{sub.adminName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {sub.email} • {sub.mobile}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={sub.permissions.approveData ? 'success' : 'default'}>
                      {sub.permissions.approveData ? 'Authorized' : 'Restricted'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusBadgeVariant(sub.status)}>{sub.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        toggleSubAdminStatus(sub.id);
                        toast('Sub-Admin Status Updated', { variant: 'info' });
                      }}
                    >
                      {sub.status === 'Active' ? 'Suspend' : 'Activate'}
                    </Button>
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
