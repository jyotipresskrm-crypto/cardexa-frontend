import React from 'react';
import { Code2, Database, ShieldCheck, Server } from 'lucide-react';
import { Card, PageHeader, Badge } from '@/components/ui/Primitives';

export default function OwnerSupportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Help, Support & Backend Integration Guide"
        description="Architecture notes and REST API contracts for connecting your Node.js + Express.js + PostgreSQL backend."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900">Recommended Database: PostgreSQL</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            PostgreSQL is strongly recommended over MongoDB for CARDEXA because the ₹2 wallet
            charging model requires strict ACID transactions, row-level locking (<code className="font-mono">SELECT ... FOR UPDATE</code>),
            unique idempotency constraints, and relational tenant isolation across Admins, Schools,
            Students, and Print Orders.
          </p>
          <Badge variant="info">Prisma ORM or Drizzle ORM recommended</Badge>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-accent-600" />
            <h2 className="text-base font-bold text-slate-900">Switching From Mock Mode to Live API</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            All REST endpoints are centralized in <code className="font-mono">src/services/api/endpoints.ts</code> and
            invoked through <code className="font-mono">src/services/api/client.ts</code>. Set{' '}
            <code className="font-mono">NEXT_PUBLIC_USE_MOCK_API=false</code> and{' '}
            <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code> in <code className="font-mono">.env.local</code> once
            your Express API is live.
          </p>
        </Card>

        <Card className="p-6 space-y-3 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Key Backend Endpoints to Implement</h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 text-xs font-mono text-slate-700 bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div>POST /api/v1/auth/login</div>
            <div>GET /api/v1/owner/overview</div>
            <div>POST /api/v1/owner/admins/:id/wallet</div>
            <div>POST /api/v1/admin/schools</div>
            <div>POST /api/v1/public/school-forms/:token/submit</div>
            <div>PATCH /api/v1/admin/students/:id (FREE — ₹0)</div>
            <div>POST /api/v1/admin/orders</div>
            <div>POST /api/v1/admin/wallet/recharge</div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Always pass an Idempotency-Key header on new student submissions to guarantee exactly-once ₹2 deduction.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
