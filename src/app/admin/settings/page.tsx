'use client';

import React, { useEffect, useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { useWalletStore } from '@/stores/useWalletStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { useToast } from '@/components/ui/ToastProvider';
import { Button, Card, EmptyState, FieldLabel, PageHeader, inputClass } from '@/components/ui/Primitives';

export default function AdminSettingsPage() {
  const activeAdminId = useActiveAdminId();
  const admins = useWalletStore((s) => s.admins);
  const updateAdmin = useWalletStore((s) => s.updateAdmin);
  const templates = useTemplateStore((s) => s.templates);
  const { toast } = useToast();
  const activeAdmin = admins.find((a) => a.id === activeAdminId);

  const [profile, setProfile] = useState({
    name: activeAdmin?.name || '',
    pressName: activeAdmin?.pressName || '',
    email: activeAdmin?.email || '',
    mobile: activeAdmin?.mobile || '',
    defaultTemplateId: templates[0]?.id || '',
    defaultPrintMode: 'front_and_back',
    whatsappAlerts: true,
  });

  useEffect(() => {
    if (!activeAdmin) return;
    setProfile((prev) => ({
      ...prev,
      name: activeAdmin.name,
      pressName: activeAdmin.pressName,
      email: activeAdmin.email,
      mobile: activeAdmin.mobile,
    }));
  }, [activeAdmin]);

  if (!activeAdmin) {
    return (
      <EmptyState
        title="Admin Account Not Found"
        description="Your active printing press profile could not be loaded. Please sign in again."
      />
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdmin(activeAdmin.id, {
      name: profile.name,
      pressName: profile.pressName,
      email: profile.email,
      mobile: profile.mobile,
    });
    toast('Press Settings Saved', { variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Printing Press Settings"
        description="Manage your business profile, default CR80 template, print defaults, and security."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Business & Print Defaults</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>Admin Name</FieldLabel>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Printing Press Name</FieldLabel>
                <input
                  value={profile.pressName}
                  onChange={(e) => setProfile({ ...profile, pressName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Email</FieldLabel>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Mobile</FieldLabel>
                <input
                  value={profile.mobile}
                  onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Default ID Card Template</FieldLabel>
                <select
                  value={profile.defaultTemplateId}
                  onChange={(e) => setProfile({ ...profile, defaultTemplateId: e.target.value })}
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
                <FieldLabel>Default Print Mode</FieldLabel>
                <select
                  value={profile.defaultPrintMode}
                  onChange={(e) => setProfile({ ...profile, defaultPrintMode: e.target.value })}
                  className={inputClass}
                >
                  <option value="front_and_back">Front + Back (Duplex)</option>
                  <option value="front_only">Front Only</option>
                  <option value="back_only">Back Only</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={profile.whatsappAlerts}
                onChange={(e) => setProfile({ ...profile, whatsappAlerts: e.target.checked })}
                className="rounded border-slate-300 text-brand-600"
              />
              Receive WhatsApp notification previews on new school submissions
            </label>

            <Button type="submit" variant="primary">
              <Save className="h-4 w-4" /> Save Settings
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4 h-fit">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-brand-600" />
            Password & Security
          </h2>
          <div>
            <FieldLabel>Current Password</FieldLabel>
            <input type="password" className={inputClass} placeholder="••••••••" />
          </div>
          <div>
            <FieldLabel>New Password</FieldLabel>
            <input type="password" className={inputClass} placeholder="Minimum 8 characters" />
          </div>
          <Button
            variant="outline"
            onClick={() =>
              toast('Password Update', {
                description: 'Password updates are saved once connected to your press account server.',
                variant: 'info',
              })
            }
          >
            Update Password
          </Button>
        </Card>
      </div>
    </div>
  );
}
