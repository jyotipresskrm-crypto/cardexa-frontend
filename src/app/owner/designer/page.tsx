import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Card, PageHeader } from '@/components/ui/Primitives';

export default function OwnerDesignerRestrictedPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="ID Card Designer — Restricted"
        description="Platform Owner accounts do not edit school ID card designs."
      />
      <Card className="p-8 max-w-xl text-center mx-auto space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          ID Card Editing is Restricted to Admins & Authorized Schools
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Per CARDEXA governance rules, the Platform Owner oversees Admins, Wallets, Payments, and
          Analytics, while only the Printing Press Admin (and any School explicitly authorized by
          that Admin) can design or edit ID cards.
        </p>
        <div className="pt-2">
          <Link
            href="/owner/templates"
            className="inline-flex items-center rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            View Templates (Read-Only)
          </Link>
        </div>
      </Card>
    </div>
  );
}
