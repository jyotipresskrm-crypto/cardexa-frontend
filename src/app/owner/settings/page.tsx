'use client';

import React, { useState } from 'react';
import { Save, Shield } from 'lucide-react';
import { useSystemStore } from '@/stores/useSystemStore';
import { useToast } from '@/components/ui/ToastProvider';
import { Button, Card, FieldLabel, PageHeader, inputClass } from '@/components/ui/Primitives';

export default function OwnerSettingsPage() {
  const settings = useSystemStore((s) => s.settings);
  const auditLogs = useSystemStore((s) => s.auditLogs);
  const updateSettings = useSystemStore((s) => s.updateSettings);
  const { toast } = useToast();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    toast('Platform Settings Saved', {
      description: 'Updated wallet pricing, registration rules, and notification defaults.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings & Activity History"
        description="Configure global CARDEXA branding, ₹2 per-student wallet fee, registration controls, and activity history."
      />

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">General & Billing Configuration</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Platform Name</FieldLabel>
              <input
                value={form.platformName}
                onChange={(e) => setForm({ ...form, platformName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Tagline</FieldLabel>
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Currency</FieldLabel>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className={inputClass}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <div>
              <FieldLabel>Wallet Charge Per New Student (INR)</FieldLabel>
              <input
                type="number"
                min={0}
                value={form.walletChargePerNewStudent}
                onChange={(e) =>
                  setForm({ ...form, walletChargePerNewStudent: Number(e.target.value) })
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Low Wallet Balance Alert Threshold (INR)</FieldLabel>
              <input
                type="number"
                min={0}
                value={form.lowBalanceThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowBalanceThreshold: Number(e.target.value) })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.allowPublicRegistration}
                onChange={(e) => setForm({ ...form, allowPublicRegistration: e.target.checked })}
                className="rounded border-slate-300 text-brand-600"
              />
              Allow public printing press registration on /register
            </label>
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whatsappNotificationsEnabled}
                onChange={(e) =>
                  setForm({ ...form, whatsappNotificationsEnabled: e.target.checked })
                }
                className="rounded border-slate-300 text-brand-600"
              />
              Enable WhatsApp notification workflows
            </label>
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.emailNotificationsEnabled}
                onChange={(e) =>
                  setForm({ ...form, emailNotificationsEnabled: e.target.checked })
                }
                className="rounded border-slate-300 text-brand-600"
              />
              Enable Email notifications for recharge and account approvals
            </label>
          </div>

          <Button type="submit" variant="primary">
            <Save className="h-4 w-4" />
            Save Platform Settings
          </Button>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Account Security & Billing Guarantees</h2>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed list-disc list-inside">
            <li>Strict workspace isolation ensures each printing press can only view and manage its own schools, students, and print batches.</li>
            <li>The ₹2 fee is charged strictly once per unique new student submission — edits, photo updates, and reprints always cost ₹0.</li>
            <li>Staff access controls let printing press admins grant or restrict Designer, Print Center, and Approval permissions per operator.</li>
            <li>Every wallet credit, deduction, and student edit is recorded in the platform activity history for full accountability.</li>
          </ul>
        </Card>
      </form>

      {/* Activity History */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Platform Activity History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{log.timestamp}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-900">{log.actor}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{log.role}</td>
                  <td className="px-4 py-3 font-mono text-xs text-brand-700">{log.action}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{log.resource}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
