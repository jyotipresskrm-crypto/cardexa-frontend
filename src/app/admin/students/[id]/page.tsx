'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useStudentStore } from '@/stores/useStudentStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useToast } from '@/components/ui/ToastProvider';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import { Badge, Button, Card, EmptyState, PageHeader, statusBadgeVariant } from '@/components/ui/Primitives';

export default function AdminStudentDetailPage() {
  const params = useParams<{ id: string }>();
  const students = useStudentStore((s) => s.students);
  const bulkUpdateStudentStatus = useStudentStore((s) => s.bulkUpdateStudentStatus);
  const schools = useSchoolStore((s) => s.schools);
  const templates = useTemplateStore((s) => s.templates);
  const { toast } = useToast();

  const student = students.find((s) => s.id === params?.id);
  const school = student ? schools.find((s) => s.id === student.schoolId) : undefined;
  const template = school
    ? templates.find((t) => t.id === school.assignedTemplateId)
    : undefined;

  if (!student || !school || !template) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/students"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Students
        </Link>
        <EmptyState
          title="Student Record Not Found"
          description="This student record does not exist or may have been removed."
          action={
            <Link
              href="/admin/students"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Return to Students
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/students"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Students
      </Link>

      <PageHeader
        title={student.studentName}
        description={`${school.name} • Ref: ${student.submissionRef} • Submitted via ${student.submittedBy}`}
        actions={
          <>
            <Button
              size="sm"
              variant="success"
              onClick={() => {
                bulkUpdateStudentStatus([student.id], 'Approved', 'Admin');
                toast('Student Approved (₹0)', { variant: 'success' });
              }}
            >
              <CheckCircle2 className="h-4 w-4" /> Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                bulkUpdateStudentStatus([student.id], 'Rejected', 'Admin');
                toast('Student Rejected', { variant: 'warning' });
              }}
            >
              <XCircle className="h-4 w-4 text-red-500" /> Reject
            </Button>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={student.photoUrl}
              alt={student.studentName}
              className="h-24 w-20 rounded-xl object-cover border border-slate-200"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant={statusBadgeVariant(student.status)}>{student.status}</Badge>
                <Badge variant={statusBadgeVariant(student.printStatus)}>
                  {student.printStatus}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Admission No: <strong className="text-slate-900">{student.admissionNumber}</strong>
              </p>
              <p className="text-xs text-slate-500">
                Class: <strong className="text-slate-900">{student.className}-{student.section}</strong> • Roll {student.rollNumber}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
            <div><span className="text-slate-400 block">Father&apos;s Name</span><span className="font-semibold text-slate-900">{student.fatherName}</span></div>
            <div><span className="text-slate-400 block">Mother&apos;s Name</span><span className="font-semibold text-slate-900">{student.motherName || '—'}</span></div>
            <div><span className="text-slate-400 block">Date of Birth</span><span className="font-semibold text-slate-900">{student.dob}</span></div>
            <div><span className="text-slate-400 block">Blood Group</span><span className="font-semibold text-slate-900">{student.bloodGroup || '—'}</span></div>
            <div><span className="text-slate-400 block">Mobile</span><span className="font-semibold text-slate-900">{student.mobile || '—'}</span></div>
            <div><span className="text-slate-400 block">Address</span><span className="font-semibold text-slate-900">{student.address || '—'}</span></div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Live 3D ID Card Preview</h2>
            <Badge variant="violet">{template.name}</Badge>
          </div>
          <FlippableIDCard
            template={template}
            data={buildCardDataFromStudent(student, school)}
            maxWidth={350}
            verticalMaxWidth={195}
          />
          <p className="mt-4 text-[11px] text-slate-500">
            Wallet charged once on creation (₹2). Subsequent edits and reprints remain FREE.
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Submission & Edit History</h2>
        <div className="space-y-2.5">
          {student.editHistory.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.action}</p>
                <p className="text-slate-500">
                  By {item.actor} • {item.timestamp}
                </p>
              </div>
              <Badge variant={item.walletCharged > 0 ? 'warning' : 'success'}>
                {item.walletCharged > 0 ? `-₹${item.walletCharged}` : 'FREE (₹0)'}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
