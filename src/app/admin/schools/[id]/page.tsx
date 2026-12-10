'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Copy,
  MessageCircle,
  RefreshCw,
  ExternalLink,
  Printer,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useOrderStore } from '@/stores/useOrderStore';
import { useToast } from '@/components/ui/ToastProvider';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { buildWhatsAppLink } from '@/lib/utils';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import { Badge, Button, Card, EmptyState, PageHeader, statusBadgeVariant } from '@/components/ui/Primitives';
import { SchoolPanelAccess } from '@/types';

const ACCESS_ITEMS: { key: keyof SchoolPanelAccess; label: string; desc: string }[] = [
  { key: 'enabled', label: 'Enable Dedicated School Panel', desc: 'Turn this school’s private panel ON/OFF' },
  { key: 'canViewStudents', label: 'View Students', desc: 'See submitted student roster' },
  { key: 'canAddStudents', label: 'Add Students', desc: 'Add new student records from panel' },
  { key: 'canEditStudents', label: 'Edit Students', desc: 'Modify existing student fields & photos' },
  { key: 'canApproveStudents', label: 'Approve Student Data', desc: 'Approve or reject student entries' },
  { key: 'canEditIDCardDesign', label: 'Edit ID Card Design', desc: 'Open ID Card Design Studio for this school' },
  { key: 'canPreviewPrintSheets', label: 'Preview A4 Print Sheets', desc: 'Access CR80 A4 Print Center preview' },
  { key: 'canExportData', label: 'Export Student Data', desc: 'Download CSV/Excel records for this school' },
];

export default function AdminSchoolDetailPage() {
  const params = useParams<{ id: string }>();
  const schools = useSchoolStore((s) => s.schools);
  const regenerateSchoolToken = useSchoolStore((s) => s.regenerateSchoolToken);
  const updateSchoolPanelAccess = useSchoolStore((s) => s.updateSchoolPanelAccess);
  const students = useStudentStore((s) => s.students);
  const templates = useTemplateStore((s) => s.templates);
  const orders = useOrderStore((s) => s.orders);
  const { toast } = useToast();
  const copyLink = useCopyToClipboard();

  const school = schools.find((s) => s.id === params?.id);
  if (!school) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/schools"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Schools
        </Link>
        <EmptyState
          title="School Not Found"
          description="The requested school record does not exist or may have been removed."
          action={
            <Link
              href="/admin/schools"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Return to Schools
            </Link>
          }
        />
      </div>
    );
  }

  const schoolStudents = students.filter((s) => s.schoolId === school.id);
  const schoolOrders = orders.filter((o) => o.schoolId === school.id);
  const template = templates.find((t) => t.id === school.assignedTemplateId);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://cardexa.co.in';
  const portalUrl = `${origin}/school/form/${school.formToken}`;
  const schoolPanelUrl = `${origin}/school-panel/${school.id}`;

  const toggleAccess = (key: keyof SchoolPanelAccess) => {
    const next = { ...school.panelAccess, [key]: !school.panelAccess[key] };
    updateSchoolPanelAccess(school.id, next);
    toast('School Panel Access Updated', {
      description: `${school.name} permissions saved.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <Link
          href="/admin/schools"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Schools
        </Link>
      </div>

      <PageHeader
        title={school.name}
        description={`${school.code} • Principal: ${school.principalName} • Session ${school.academicSession}`}
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyLink(portalUrl, 'School Data-Entry Link Copied')}
            >
              <Copy className="h-4 w-4" /> Copy Form Link
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                window.open(
                  buildWhatsAppLink(
                    school.contactNumber,
                    `Submit student ID details for ${school.name}: ${portalUrl}`
                  ),
                  '_blank',
                  'noopener,noreferrer'
                )
              }
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" /> Share WhatsApp
            </Button>
            <Link
              href={`/school-panel/${school.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100"
            >
              <Building2 className="h-4 w-4" /> Open School Panel
            </Link>
            <Link
              href="/admin/print-center"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Printer className="h-4 w-4" /> Print Batch
            </Link>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* School Overview & Data Entry Link */}
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">School Overview & Portal Links</h2>
            <Badge variant={statusBadgeVariant(school.status)}>{school.status}</Badge>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block">Address</span>
              <span className="font-medium text-slate-800">{school.address}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Contact & Email</span>
              <span className="font-medium text-slate-800">
                {school.contactNumber} • {school.email}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-brand-900">
                Unique School Data-Entry URL
              </span>
              <Button
                size="xs"
                variant="outline"
                onClick={async () => {
                  const next = await regenerateSchoolToken(school.id);
                  toast('School Form Link Reset', {
                    description: `New school form code: ${next}`,
                    variant: 'info',
                  });
                }}
              >
                <RefreshCw className="h-3 w-3" /> Reset Form Link
              </Button>
            </div>
            <p className="font-mono text-xs text-brand-800 break-all bg-white rounded-lg px-3 py-2 border border-brand-100">
              {portalUrl}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={`/school/form/${school.formToken}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
              >
                Open Live School Form <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => copyLink(schoolPanelUrl, 'Dedicated School Panel URL Copied')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-brand-700"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Dedicated Panel URL
              </button>
            </div>
          </div>
        </Card>

        {/* Assigned 3D Flippable Template Preview */}
        <Card className="lg:col-span-5 p-5 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Assigned ID Design (3D Flip)</h2>
            <Badge variant="violet">{template?.name || 'Unassigned'}</Badge>
          </div>
          {template ? (
            <FlippableIDCard
              template={template}
              data={buildCardDataFromStudent(schoolStudents[0], school)}
              maxWidth={290}
              verticalMaxWidth={165}
            />
          ) : (
            <EmptyState
              title="No Template Assigned"
              description="Assign an ID card template to this school to preview it here."
            />
          )}
          <Link
            href="/admin/designer"
            className="mt-4 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Customize in ID Card Designer →
          </Link>
        </Card>
      </div>

      {/* Dedicated School Panel Access Control (Admin Controlled) */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Dedicated School Panel Access Control
            </h2>
            <p className="text-xs text-slate-500">
              Admin decides exactly what {school.name}&apos;s dedicated panel ({`/school-panel/${school.id}`}) can view or edit.
            </p>
          </div>
          <Link
            href={`/school-panel/${school.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            Launch School Panel <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACCESS_ITEMS.map((item) => {
            const enabled = school.panelAccess[item.key];
            return (
              <label
                key={item.key}
                className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition ${
                  enabled
                    ? 'border-brand-300 bg-brand-50/40'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => toggleAccess(item.key)}
                  className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                />
                <div className="text-xs">
                  <p className="font-semibold text-slate-900">{item.label}</p>
                  <p className="text-slate-500">{item.desc}</p>
                </div>
              </label>
            );
          })}
        </div>
      </Card>

      {/* School Students */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Submitted Students ({schoolStudents.length})
          </h2>
          <span className="text-xs text-slate-500">
            Printing Orders: {schoolOrders.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class / Roll</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3">Print</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {schoolStudents.map((stu) => (
                <tr key={stu.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">{stu.studentName}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {stu.className}-{stu.section} • Roll {stu.rollNumber}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusBadgeVariant(stu.status)}>{stu.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusBadgeVariant(stu.printStatus)}>{stu.printStatus}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/students/${stu.id}`}
                      className="font-semibold text-brand-600 hover:underline"
                    >
                      View Record
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
