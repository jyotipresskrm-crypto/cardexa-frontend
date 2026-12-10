'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Palette,
  Printer,
  Wallet,
  Building2,
  ShieldCheck,
  Smartphone,
  ChevronDown,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Card, Badge } from '@/components/ui/Primitives';

const FEATURES = [
  {
    icon: Building2,
    title: 'Multi-School Data Collection Links',
    desc: 'Generate unique school portal URLs and share via WhatsApp so schools submit student data and photos directly.',
  },
  {
    icon: Sparkles,
    title: 'Live ID Card Preview Before Submit',
    desc: 'School staff inspect the exact Front & Back ID card rendering in real time before confirming any student record.',
  },
  {
    icon: Palette,
    title: 'SVG CR80 ID Card Designer',
    desc: 'Precision vector designer at 85.6 × 54 mm with drag-and-drop layers, dynamic placeholders, QR codes, and barcodes.',
  },
  {
    icon: Printer,
    title: 'A4 10-Card Press Print Center',
    desc: 'Arrange 10 CR80 cards in a 2×5 A4 layout with cut guides, registration marks, duplex alignment, and calibration.',
  },
  {
    icon: Wallet,
    title: 'Transparent ₹2 Per New ID Wallet',
    desc: 'Pay only ₹2 once per new student entry. Edits, photo updates, approvals, and reprints are always free.',
  },
  {
    icon: ShieldCheck,
    title: 'Owner, Admin & Sub-Admin RBAC',
    desc: 'Granular module-level permissions for printing operators and isolated tenant access per printing press.',
  },
];

const WORKFLOW_STEPS = [
  'Owner creates Press Admin accounts & manages wallets',
  'Admin registers schools and assigns CR80 ID templates',
  'Admin generates and shares unique school links on WhatsApp',
  'School enters student details, captures photo & checks live preview',
  'Admin approves records & imposes 10 cards per A4 sheet for printing',
];

const FAQS = [
  {
    q: 'How does the ₹2 wallet charging rule work?',
    a: 'Your wallet is deducted ₹2 exactly once when a unique new student ID entry is successfully submitted. Editing student details, replacing a blurry photo, or reprinting an existing card is completely free.',
  },
  {
    q: 'Are CR80 dimensions preserved when printing on A4 sheets?',
    a: 'Yes. CARDEXA renders every card using vector SVG in millimeters (85.6 × 54 mm) and outputs a dedicated @media print A4 (210 × 297 mm) 2×5 grid with configurable margins, gaps, cut guides, and back-side duplex offsets.',
  },
  {
    q: 'Can schools submit student photos from mobile phones?',
    a: 'Yes. The School Data Entry Portal is mobile-responsive and supports both device gallery uploads and live camera capture with crop/zoom controls.',
  },
  {
    q: 'Is this frontend ready for a custom Node.js / PostgreSQL backend?',
    a: 'Yes. All API contracts, idempotency headers, and service layers are cleanly separated from UI components in src/services/api/.',
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <Badge variant="info" className="mb-4">
                Built for Commercial Printing Presses
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
                School ID Card Production,{' '}
                <span className="text-brand-600">Engineered for Scale.</span>
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                CARDEXA centralizes multi-school student data collection, live CR80 card previews,
                vector template design, A4 10-card print imposition, and ₹2 pay-per-card wallet
                billing in one commercial SaaS workspace.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition"
                >
                  <span>Explore Admin Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/owner/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <span>Owner Panel</span>
                </Link>
                <Link
                  href="/school/form/CMA-LKO-2026-TOKEN"
                  className="inline-flex items-center gap-2 rounded-xl border border-accent-200 bg-accent-50 px-5 py-3 text-sm font-semibold text-accent-700 hover:bg-accent-100 transition"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>Try School Portal</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> CR80 85.6 × 54 mm Exact
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 10 Cards / A4 Sheet
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> ₹2 Once Per New Student
                </span>
              </div>
            </motion.div>

            {/* Dashboard Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="rounded-2xl border border-slate-200 bg-navy-900 p-4 shadow-2xl">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs text-slate-400 font-mono">
                    cardexa.app / admin / dashboard
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-navy-800 p-3.5 border border-slate-700/60">
                    <p className="text-[11px] text-slate-400">Active Schools</p>
                    <p className="mt-1 text-xl font-bold text-white">24</p>
                    <p className="text-[10px] text-emerald-400 mt-0.5">+4 this month</p>
                  </div>
                  <div className="rounded-xl bg-navy-800 p-3.5 border border-slate-700/60">
                    <p className="text-[11px] text-slate-400">Students Ready</p>
                    <p className="mt-1 text-xl font-bold text-white">14,820</p>
                    <p className="text-[10px] text-brand-400 mt-0.5">1,482 A4 sheets</p>
                  </div>
                  <div className="rounded-xl bg-navy-800 p-3.5 border border-slate-700/60">
                    <p className="text-[11px] text-slate-400">Wallet Balance</p>
                    <p className="mt-1 text-xl font-bold text-white">₹4,250</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">₹2 / new ID</p>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-white p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-900">
                      A4 CR80 Print Queue — Ready
                    </span>
                    <Badge variant="success">2×5 Imposition</Badge>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[85.6/54] rounded border border-brand-200 bg-brand-50/70 flex flex-col justify-between p-1.5"
                      >
                        <div className="h-1.5 w-full rounded-sm bg-brand-600" />
                        <div className="flex items-center gap-1">
                          <div className="h-3 w-2.5 rounded-sm bg-slate-300" />
                          <div className="space-y-0.5 flex-1">
                            <div className="h-1 w-full bg-slate-400 rounded" />
                            <div className="h-1 w-2/3 bg-slate-300 rounded" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="violet">Complete Press Workflow</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Everything a Modern ID Card Press Needs
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Eliminate scattered WhatsApp photos, Excel formatting errors, and manual CorelDRAW
            imposition with one structured SaaS pipeline.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} className="p-6 hover:shadow-card-hover transition-shadow">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Workflow */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              From School Link to Cut-Ready A4 Sheet in 5 Steps
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Built around real Indian school ID card printing press operations.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-5">
            {WORKFLOW_STEPS.map((step, i) => (
              <div
                key={step}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <p className="mt-3 text-sm font-medium text-slate-800 leading-snug">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-navy-900 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <Badge variant="violet" className="bg-accent-600/20 text-accent-100 border-accent-500/30">
              Predictable Wallet Pricing
            </Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              ₹2 Per New Student ID. Zero Surprise Fees.
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Recharge your Admin wallet via UPI, Razorpay, or Bank Transfer. Editing existing
              student data, replacing photographs, and reprinting approved batches never trigger
              duplicate deductions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 transition"
            >
              View Plans & Pricing
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-slate-700 bg-navy-800 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-700 transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Sample Testimonials (Clearly Labeled as Sample Content) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Built for High-Volume Presses</h2>
          <Badge variant="warning">Sample Testimonials (Preview Content)</Badge>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              quote:
                'Sending a single WhatsApp portal link to schools cut our data-entry typing time by over 80% during admission season.',
              author: 'Sample Press Owner — Lucknow',
              role: '25+ School Contracts',
            },
            {
              quote:
                'Because schools see the live ID card preview before hitting submit, spelling errors and cropped heads dropped dramatically.',
              author: 'Sample Operations Admin — Kanpur',
              role: 'Commercial Offset & PVC Press',
            },
            {
              quote:
                'The 10-card A4 imposition with back-side offset calibration prints straight from Chrome without exporting PDFs manually.',
              author: 'Sample Print Coordinator — New Delhi',
              role: 'Institutional Card Bureau',
            },
          ].map((item) => (
            <Card key={item.author} className="p-6">
              <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-900">{item.author}</p>
                <p className="text-[11px] text-slate-500">{item.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white border-t border-slate-200/80 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
