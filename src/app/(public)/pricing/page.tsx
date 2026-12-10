import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Card, Badge } from '@/components/ui/Primitives';

const PLANS = [
  {
    name: 'Starter Press',
    price: '₹999',
    period: '/month + ₹2 per new student ID',
    desc: 'Ideal for boutique printing presses handling up to 10 schools per session.',
    featured: false,
    items: [
      'Up to 10 active schools',
      '1 Admin + 2 Sub-admin operators',
      'CR80 Card Designer & Template Library',
      'A4 10-Card Print Center (Front + Back)',
      'Unique school data-entry links',
      'Free student edits & reprints',
    ],
  },
  {
    name: 'Press Pro',
    price: '₹2,499',
    period: '/month + ₹2 per new student ID',
    desc: 'Built for high-volume commercial presses serving schools, colleges, and institutes.',
    featured: true,
    items: [
      'Unlimited schools & academic sessions',
      'Up to 10 Sub-admin operators with access controls',
      'Bulk CSV import & export',
      'WhatsApp share & notification workflows',
      'Advanced printer duplex calibration',
      'Priority onboarding & support',
    ],
  },
  {
    name: 'Enterprise Network',
    price: 'Custom',
    period: 'Volume wallet slabs available',
    desc: 'For multi-branch printing groups and white-label regional distributors.',
    featured: false,
    items: [
      'Full Owner Panel & multi-admin hierarchy',
      'Custom domain & white-label branding',
      'Dedicated cloud database & priority SLA',
      'Custom WhatsApp Business integration',
      'Automated Razorpay / UPI settlement',
      'Dedicated account engineer',
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Badge variant="violet">Transparent SaaS + Wallet Model</Badge>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Simple Plans Built for Press Margins
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Every plan includes the ₹2 per-new-student wallet rule: you only pay once per unique
          submitted student. Edits, photo replacements, and reprints are always ₹0.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={`p-7 flex flex-col justify-between ${
              plan.featured ? 'border-brand-600 ring-2 ring-brand-600/15' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
                {plan.featured && <Badge variant="info">Most Popular</Badge>}
              </div>
              <p className="mt-2 text-sm text-slate-600">{plan.desc}</p>
              <div className="mt-5">
                <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                <p className="text-xs text-slate-500 mt-1">{plan.period}</p>
              </div>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                {plan.items.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={plan.price === 'Custom' ? '/contact' : '/register'}
              className={`mt-8 block rounded-xl py-2.5 text-center text-sm font-semibold transition ${
                plan.featured
                  ? 'bg-brand-600 text-white hover:bg-brand-700'
                  : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {plan.price === 'Custom' ? 'Contact Sales' : 'Get Started'}
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
