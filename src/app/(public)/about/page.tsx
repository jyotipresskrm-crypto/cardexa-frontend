import React from 'react';
import Link from 'next/link';
import { Card, Badge } from '@/components/ui/Primitives';
import { Layers, ShieldCheck, Printer, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl">
        <Badge variant="info">About CARDEXA</Badge>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Purpose-Built Identity Infrastructure for Printing Presses
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Every academic session, printing presses collect thousands of student photographs,
          handwritten registers, and spreadsheets across dozens of schools. CARDEXA replaces manual
          file chasing with a structured workflow from school data entry to calibrated A4 CR80
          sheet printing.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {[
          {
            icon: Users,
            title: 'Multi-Role Architecture',
            desc: 'Dedicated workspaces for Platform Owners, Printing Press Admins, permission-scoped Sub-admins, and verified School Coordinators.',
          },
          {
            icon: Layers,
            title: 'Exact CR80 Card Sizing',
            desc: 'Templates are stored as millimeter-accurate vector layouts (85.6 × 54 mm) so student cards render identically in live previews and print sheets.',
          },
          {
            icon: Printer,
            title: 'Production Print Center',
            desc: 'Built-in 10-card A4 imposition with front/back duplex mirroring, cut guides, registration marks, and millimeter calibration offsets.',
          },
          {
            icon: ShieldCheck,
            title: 'Ledger-Grade Wallet Billing',
            desc: 'Strict once-per-student ₹2 deductions with a complete transaction ledger and zero charges on edits or reprints.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-3">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </Card>
          );
        })}
      </div>

      <Card className="p-8 bg-navy-900 text-white border-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold">Ready to test the full workflow?</h3>
          <p className="mt-1 text-sm text-slate-300">
            Jump into the Admin Dashboard or test the live School Data Entry Portal.
          </p>
        </div>
        <Link
          href="/admin/dashboard"
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 transition shrink-0"
        >
          Launch Workspace
        </Link>
      </Card>
    </div>
  );
}
