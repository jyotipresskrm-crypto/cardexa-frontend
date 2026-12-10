import React from 'react';
import Link from 'next/link';
import { Card, Badge } from '@/components/ui/Primitives';
import {
  LayoutDashboard,
  Building2,
  Smartphone,
  GraduationCap,
  Palette,
  Printer,
  Wallet,
  ClipboardList,
  BarChart3,
  UserCog,
  Bell,
  Layers,
} from 'lucide-react';

const MODULES = [
  { icon: LayoutDashboard, title: 'Owner Analytics Panel', desc: 'Track total admins, active schools, students, orders, wallet balances, platform revenue, and activity history.' },
  { icon: Building2, title: 'School Management', desc: 'Manage school profiles, logos, academic sessions, assigned templates, and unique school form links.' },
  { icon: Smartphone, title: 'School Data Entry Portal', desc: 'Device upload + live camera photo capture with crop/reposition and a Live ID Card Preview above the Submit button.' },
  { icon: GraduationCap, title: 'Student Management', desc: 'Search, filter, sort, paginate, bulk approve/reject/print, CSV import/export, and free editing with edit history.' },
  { icon: Palette, title: 'ID Card Design Studio', desc: 'CR80 horizontal & vertical vector editor with layers, drag-and-drop, auto-fill fields, QR codes, barcodes, and undo/redo.' },
  { icon: Layers, title: 'Template Library', desc: 'Reusable designs across School, College, Coaching, Staff, Teacher, and Visitor ID card categories.' },
  { icon: Printer, title: 'CR80 A4 Print Center', desc: '10 cards per A4 sheet (2×5), Front Only / Back Only / Front+Back, duplex modes, cut guides, and calibration.' },
  { icon: Wallet, title: '₹2 Wallet Ledger', desc: 'Strict once-per-student ₹2 charge per new student submission; edits, photo updates, and reprints remain free.' },
  { icon: ClipboardList, title: 'Order Management', desc: 'Track printing jobs from Draft and Pending Approval through Ready to Print, Printing, and Completed.' },
  { icon: UserCog, title: 'Sub-Admin Permissions', desc: 'Granular module-level View/Add/Edit/Delete permission matrix with individual switches.' },
  { icon: BarChart3, title: 'Reports & Analytics', desc: 'Filterable breakdowns by date, school, and admin with CSV export and printable report views.' },
  { icon: Bell, title: 'In-App & WhatsApp Alerts', desc: 'Instant submission alerts, low-balance warnings, and one-click WhatsApp school link sharing.' },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-12">
        <Badge variant="info">Platform Modules</Badge>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Every Module Engineered for ID Card Production
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Explore the complete CARDEXA suite covering data intake, vector card design, wallet
          accounting, and press-ready A4 output.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-3">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">{m.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{m.desc}</p>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/admin/designer"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition"
        >
          Open ID Card Design Studio
        </Link>
      </div>
    </div>
  );
}
