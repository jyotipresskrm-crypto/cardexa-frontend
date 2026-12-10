import React from 'react';
import { Printer, ShieldCheck, Wallet, Building2 } from 'lucide-react';
import { Card, PageHeader, Badge } from '@/components/ui/Primitives';

export default function OwnerSupportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Operations Guide"
        description="Reference guide for printing press onboarding, ₹2 wallet billing rules, school data collection, and A4 sheet calibration."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900">Wallet Billing Policy (₹2 Once Rule)</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Each unique new student submission deducts ₹2 from the assigned printing press
            wallet. Duplicate submissions with the same admission number are blocked automatically,
            and editing student details, replacing photographs, or reprinting ID cards is always ₹0.
          </p>
          <Badge variant="info">Zero duplicate charges guaranteed</Badge>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-accent-600" />
            <h2 className="text-base font-bold text-slate-900">School Data Collection Workflow</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Admins can share a unique School Form Link directly on WhatsApp or enable a dedicated
            School Panel for school coordinators to review entries, fix spelling mistakes, and
            approve student records before printing.
          </p>
        </Card>

        <Card className="p-6 space-y-3 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Printer className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">CR80 & A4 Print Center Checklist</h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-slate-700 bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div>• Standard card size: 85.6 × 54 mm (Horizontal or Vertical)</div>
            <div>• A4 imposition grid: 2 columns × 5 rows (10 cards per sheet)</div>
            <div>• Enable 100% scale & disable browser headers/footers when printing</div>
            <div>• Use Back X / Y Offset (mm) to align double-sided duplex sheets</div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Need press onboarding assistance? Contact support@cardexa.com or +91 98000 00000.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
