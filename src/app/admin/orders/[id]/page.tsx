'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Printer } from 'lucide-react';
import { useOrderStore } from '@/stores/useOrderStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { formatINR } from '@/lib/utils';
import { SVGCardRenderer, buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { Badge, Card, EmptyState, PageHeader, statusBadgeVariant } from '@/components/ui/Primitives';

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orders = useOrderStore((s) => s.orders);
  const students = useStudentStore((s) => s.students);
  const schools = useSchoolStore((s) => s.schools);
  const templates = useTemplateStore((s) => s.templates);

  const order = orders.find((o) => o.id === params?.id);
  const school = order ? schools.find((s) => s.id === order.schoolId) : undefined;
  const template = order ? templates.find((t) => t.id === order.templateId) : undefined;

  if (!order || !school || !template) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
        </Link>
        <EmptyState
          title="Print Order Not Found"
          description="The requested printing order could not be found."
          action={
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Return to Orders
            </Link>
          }
        />
      </div>
    );
  }

  const orderStudents = students.filter((s) => order.studentIds.includes(s.id));

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
      </Link>

      <PageHeader
        title={`${order.orderNumber} — ${order.schoolName}`}
        description={`Order Date: ${order.orderDate} • ${order.totalCards} cards • ${order.printMode.replace(/_/g, ' ')}`}
        actions={
          <Link
            href="/admin/print-center"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Printer className="h-4 w-4" /> Open in A4 Print Center
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Order Status</p>
          <div className="mt-2"><Badge variant={statusBadgeVariant(order.status)}>{order.status}</Badge></div>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Total Cards</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{order.totalCards}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Template</p>
          <p className="mt-1 text-sm font-semibold text-brand-700">{order.templateName}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Estimated Value</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{formatINR(order.amount)}</p>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Card Previews ({orderStudents.length})</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orderStudents.map((stu) => (
            <div key={stu.id} className="rounded-xl border border-slate-200 p-3 bg-slate-50/70 flex flex-col items-center gap-2">
              <div
                className="rounded-lg overflow-hidden shadow-sm border border-slate-200 bg-white w-full"
                style={{
                  maxWidth: template.orientation === 'vertical' ? '140px' : '240px',
                  aspectRatio: template.orientation === 'vertical' ? '54 / 85.6' : '85.6 / 54',
                }}
              >
                <SVGCardRenderer
                  template={template}
                  side="front"
                  data={buildCardDataFromStudent(stu, school)}
                  className="w-full h-full"
                />
              </div>
              <p className="text-xs font-semibold text-slate-800">{stu.studentName}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 space-y-2.5">
        <h2 className="text-sm font-bold text-slate-900">Order Activity & Notes</h2>
        {order.notes && (
          <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
            Note: {order.notes}
          </p>
        )}
        <div className="space-y-2 pt-1">
          {order.activity.map((act) => (
            <div key={act.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2 last:border-none">
              <span className="text-slate-800 font-medium">{act.text}</span>
              <span className="text-slate-400 font-mono">{act.time}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
