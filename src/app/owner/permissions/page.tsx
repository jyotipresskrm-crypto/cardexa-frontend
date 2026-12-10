import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Badge, Card, PageHeader } from '@/components/ui/Primitives';

const MATRIX = [
  { capability: 'Manage Platform Admins & Wallets', owner: 'Full', admin: 'None', subAdmin: 'None', school: 'None' },
  { capability: 'Approve Recharge Requests & Pricing', owner: 'Full', admin: 'Request Only', subAdmin: 'None', school: 'None' },
  { capability: 'Register Schools & Form Links', owner: 'Full', admin: 'Own Press', subAdmin: 'If Assigned', school: 'None' },
  { capability: 'Submit Student Data & Photo', owner: 'Full', admin: 'Own Press', subAdmin: 'If Assigned', school: 'School Form Link Only' },
  { capability: 'Approve / Reject Student Data', owner: 'Full', admin: 'Own Press', subAdmin: 'If Authorized', school: 'None' },
  { capability: 'ID Card Designer & A4 Print Center', owner: 'Full', admin: 'Own Press', subAdmin: 'If Assigned', school: 'Preview Only' },
  { capability: 'Platform Settings & Activity History', owner: 'Full', admin: 'None', subAdmin: 'None', school: 'None' },
];

export default function OwnerPermissionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Role & Permission Controls"
        description="Staff and school access permissions enforced across Owner, Admin, Sub-Admin, and School Portal accounts."
      />
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-bold text-slate-900">Staff Access Controls</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Capability</th>
                <th className="px-5 py-3">Owner</th>
                <th className="px-5 py-3">Admin</th>
                <th className="px-5 py-3">Sub-Admin</th>
                <th className="px-5 py-3">School Portal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{row.capability}</td>
                  <td className="px-5 py-3"><Badge variant="success">{row.owner}</Badge></td>
                  <td className="px-5 py-3"><Badge variant={row.admin === 'None' ? 'danger' : 'info'}>{row.admin}</Badge></td>
                  <td className="px-5 py-3"><Badge variant={row.subAdmin === 'None' ? 'danger' : 'warning'}>{row.subAdmin}</Badge></td>
                  <td className="px-5 py-3"><Badge variant={row.school === 'None' ? 'danger' : 'violet'}>{row.school}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
