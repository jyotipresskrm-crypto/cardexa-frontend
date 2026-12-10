'use client';

import React, { useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  GraduationCap,
  Palette,
  Printer,
  ExternalLink,
  LogOut,
  ShieldAlert,
  CheckCircle2,
  Lock,
  Plus,
  Search,
  Edit2,
  Eye,
  Upload,
  Copy,
  MessageCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Student } from '@/types';
import { useMockStore } from '@/services/api/mockStore';
import { useAuth } from '@/services/auth/authContext';
import { useToast } from '@/components/ui/ToastProvider';
import { buildWhatsAppLink } from '@/lib/utils';
import { makeStudentAvatar } from '@/services/api/mockData';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import { IDCardDesigner } from '@/components/designer/IDCardDesigner';
import { PrintCenterModule } from '@/components/printing/PrintCenterModule';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FieldLabel,
  Modal,
  StatCard,
  inputClass,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

type SchoolTab = 'overview' | 'students' | 'designer' | 'print';

export default function DedicatedSchoolPanelPage() {
  const params = useParams<{ schoolId: string }>();
  const router = useRouter();
  const { logout } = useAuth();
  const { toast } = useToast();
  const {
    schools,
    students,
    templates,
    submitNewStudent,
    updateStudent,
    bulkUpdateStudentStatus,
  } = useMockStore();

  const school = schools.find((s) => s.id === params?.schoolId) || schools[0];
  const [tab, setTab] = useState<SchoolTab>('overview');

  // Student list & mistake-editing state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewStudent, setPreviewStudent] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState({
    studentName: '',
    fatherName: '',
    motherName: '',
    className: 'Class 8',
    section: 'A',
    rollNumber: '',
    admissionNumber: '',
    dob: '2013-08-15',
    bloodGroup: 'B+',
    mobile: '',
    address: '',
    photoUrl: '',
  });

  const schoolStudents = useMemo(
    () => (school ? students.filter((s) => s.schoolId === school.id) : []),
    [students, school]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schoolStudents.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        s.admissionNumber.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    });
  }, [schoolStudents, search, statusFilter]);

  if (!school) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <Card className="p-8 text-center max-w-md space-y-3">
          <h1 className="text-lg font-bold text-slate-900">School Panel Not Found</h1>
          <Link href="/login" className="text-xs font-semibold text-brand-600">
            Return to Sign In
          </Link>
        </Card>
      </div>
    );
  }

  const access = school.panelAccess;
  const template =
    templates.find((t) => t.id === school.assignedTemplateId) || templates[0];

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://cardexa.co.in';
  const publicFormUrl = `${origin}/school/form/${school.formToken}`;

  if (!access.enabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <Card className="p-8 text-center max-w-md space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">{school.name} — Panel Disabled</h1>
          <p className="text-xs text-slate-600">
            Your printing press Admin has temporarily disabled this school panel. Please contact
            your printing press Admin to enable access.
          </p>
          <Button variant="outline" onClick={() => router.push('/login')}>
            Back to Sign In
          </Button>
        </Card>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      studentName: '',
      fatherName: '',
      motherName: '',
      className: 'Class 8',
      section: 'A',
      rollNumber: '',
      admissionNumber: `${school.code}-26-${Math.floor(1000 + Math.random() * 9000)}`,
      dob: '2013-08-15',
      bloodGroup: 'B+',
      mobile: '',
      address: '',
      photoUrl: '',
    });
    setFormOpen(true);
  };

  const openEditModal = (stu: Student) => {
    setEditingStudent(stu);
    setForm({
      studentName: stu.studentName,
      fatherName: stu.fatherName,
      motherName: stu.motherName || '',
      className: stu.className,
      section: stu.section,
      rollNumber: stu.rollNumber,
      admissionNumber: stu.admissionNumber,
      dob: stu.dob,
      bloodGroup: stu.bloodGroup || 'B+',
      mobile: stu.mobile || '',
      address: stu.address || '',
      photoUrl: stu.photoUrl || '',
    });
    setFormOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Invalid Image', { description: 'Please upload a JPG or PNG photo.', variant: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedPhoto =
      form.photoUrl ||
      makeStudentAvatar(
        (form.studentName || 'ST')
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        school.logoColor
      );

    if (editingStudent) {
      updateStudent(
        editingStudent.id,
        {
          studentName: form.studentName.trim(),
          fatherName: form.fatherName.trim(),
          motherName: form.motherName.trim() || undefined,
          className: form.className.trim(),
          section: form.section.trim(),
          rollNumber: form.rollNumber.trim(),
          admissionNumber: form.admissionNumber.trim(),
          dob: form.dob,
          bloodGroup: form.bloodGroup,
          mobile: form.mobile.trim() || undefined,
          address: form.address.trim() || undefined,
          photoUrl: resolvedPhoto,
        },
        `${school.name} Panel`
      );
      toast('Student Mistake Fixed (₹0 FREE)', {
        description: `${form.studentName}'s details & ID card preview have been updated.`,
        variant: 'success',
      });
      setFormOpen(false);
    } else {
      const res = submitNewStudent({
        schoolId: school.id,
        studentName: form.studentName.trim(),
        fatherName: form.fatherName.trim(),
        motherName: form.motherName.trim() || undefined,
        className: form.className.trim(),
        section: form.section.trim(),
        rollNumber: form.rollNumber.trim(),
        admissionNumber: form.admissionNumber.trim(),
        dob: form.dob,
        bloodGroup: form.bloodGroup,
        mobile: form.mobile.trim() || undefined,
        address: form.address.trim() || undefined,
        academicSession: school.academicSession,
        photoUrl: resolvedPhoto,
        submittedBy: 'School Portal',
      });
      if (!res.success) {
        toast('Could Not Add Student', { description: res.error, variant: 'error' });
        return;
      }
      toast('New Student Added!', {
        description: `${form.studentName} added to your school ID list.`,
        variant: 'success',
      });
      setFormOpen(false);
    }
  };

  const navItems: {
    id: SchoolTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    allowed: boolean;
  }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, allowed: true },
    { id: 'students', label: 'Students & Edit', icon: GraduationCap, allowed: access.canViewStudents },
    { id: 'designer', label: 'ID Card Designer', icon: Palette, allowed: access.canEditIDCardDesign },
    { id: 'print', label: 'Print Preview', icon: Printer, allowed: access.canPreviewPrintSheets },
  ];

  const liveModalCardData = buildCardDataFromStudent(
    {
      studentName: form.studentName || 'Student Name',
      fatherName: form.fatherName || "Father's Name",
      className: form.className,
      section: form.section,
      rollNumber: form.rollNumber || '01',
      admissionNumber: form.admissionNumber || `${school.code}-26-001`,
      dob: form.dob,
      bloodGroup: form.bloodGroup,
      mobile: form.mobile || '+91 98XXX XXXXX',
      academicSession: school.academicSession,
      photoUrl:
        form.photoUrl ||
        makeStudentAvatar(
          (form.studentName || 'ST')
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          school.logoColor
        ),
    },
    school
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Isolated School Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-navy-900 text-slate-300 z-30">
        <div className="px-5 py-5 border-b border-slate-800 flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white shrink-0"
            style={{ backgroundColor: school.logoColor }}
          >
            {school.logoText}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{school.name}</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Dedicated School Panel
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems
            .filter((item) => item.allowed)
            .map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <Link
            href={`/school/form/${school.formToken}`}
            className="flex items-center justify-between rounded-xl bg-navy-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-navy-700"
          >
            <span>Open Public Student Form</span>
            <ExternalLink className="h-3.5 w-3.5 text-brand-400" />
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main School Workspace */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 h-16 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900">{school.name}</h1>
            <p className="text-[11px] text-slate-500">
              Session {school.academicSession} • Code: {school.code}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {access.canAddStudents && (
              <Button size="xs" variant="primary" onClick={openAddModal}>
                <Plus className="h-3.5 w-3.5" /> Add Student
              </Button>
            )}
            <div className="flex lg:hidden gap-1">
              {navItems
                .filter((i) => i.allowed)
                .map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setTab(i.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                      tab === i.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {i.label.split(' ')[0]}
                  </button>
                ))}
            </div>
          </div>
        </header>

        <motion.main
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6"
        >
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Total Students"
                  value={schoolStudents.length}
                  icon={<GraduationCap className="h-5 w-5" />}
                  accent="indigo"
                />
                <StatCard
                  label="Pending Review"
                  value={schoolStudents.filter((s) => s.status === 'Pending Approval').length}
                  icon={<Clock className="h-5 w-5" />}
                  accent="amber"
                />
                <StatCard
                  label="Approved IDs"
                  value={schoolStudents.filter((s) => s.status === 'Approved').length}
                  icon={<CheckCircle2 className="h-5 w-5" />}
                  accent="emerald"
                />
                <StatCard
                  label="ID Card Design"
                  value={access.canEditIDCardDesign ? 'Editable' : 'Locked'}
                  subtext="Set by Printing Press Admin"
                  icon={
                    access.canEditIDCardDesign ? (
                      <Palette className="h-5 w-5" />
                    ) : (
                      <Lock className="h-5 w-5" />
                    )
                  }
                  accent="violet"
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                <Card className="lg:col-span-6 p-6 flex flex-col items-center justify-center gap-4">
                  <div className="w-full flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">Your Active ID Card (3D Flip)</h2>
                    <Badge variant="violet">{template.name}</Badge>
                  </div>
                  <FlippableIDCard
                    template={template}
                    data={buildCardDataFromStudent(schoolStudents[0], school)}
                    maxWidth={360}
                    verticalMaxWidth={210}
                  />
                  <div className="flex flex-wrap gap-2">
                    {access.canViewStudents && (
                      <Button size="sm" variant="primary" onClick={() => setTab('students')}>
                        <Edit2 className="h-3.5 w-3.5" /> View Entries & Fix Mistakes
                      </Button>
                    )}
                    {access.canEditIDCardDesign && (
                      <Button size="sm" variant="outline" onClick={() => setTab('designer')}>
                        <Palette className="h-3.5 w-3.5" /> Edit ID Design
                      </Button>
                    )}
                  </div>
                </Card>

                <Card className="lg:col-span-6 p-6 space-y-4">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Quick Actions & Student Entry Link
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Share your school link with parents/teachers or manage student mistakes directly here.
                    </p>
                  </div>

                  <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3.5 space-y-2">
                    <span className="text-xs font-semibold text-brand-900">
                      School Student Data-Entry Link
                    </span>
                    <p className="font-mono text-[11px] text-brand-800 break-all bg-white rounded-lg px-3 py-2 border border-brand-100">
                      {publicFormUrl}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard?.writeText(publicFormUrl).catch(() => {});
                          toast('Link Copied!', { description: publicFormUrl, variant: 'info' });
                        }}
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy Link
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() =>
                          window.open(
                            buildWhatsAppLink(
                              '',
                              `Submit student ID card details for ${school.name}: ${publicFormUrl}`
                            ),
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> Share on WhatsApp
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 text-xs pt-1">
                    {[
                      { label: 'View All Entries', ok: access.canViewStudents },
                      { label: 'Add New Students', ok: access.canAddStudents },
                      { label: 'Fix / Edit Mistakes', ok: access.canEditStudents },
                      { label: 'Approve Entries', ok: access.canApproveStudents },
                      { label: 'Edit ID Card Design', ok: access.canEditIDCardDesign },
                      { label: 'Preview Print Sheets', ok: access.canPreviewPrintSheets },
                    ].map((p) => (
                      <div
                        key={p.label}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
                      >
                        <span className="font-medium text-slate-700">{p.label}</span>
                        <Badge variant={p.ok ? 'success' : 'danger'}>
                          {p.ok ? 'Enabled' : 'Locked'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* STUDENTS & FIX MISTAKES TAB (100% Scoped to THIS School) */}
          {tab === 'students' && access.canViewStudents && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {school.name} — Student Entries ({schoolStudents.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Check all submitted entries, fix spelling or photo mistakes (₹0 FREE), or add new students.
                  </p>
                </div>
                {access.canAddStudents && (
                  <Button variant="primary" size="sm" onClick={openAddModal}>
                    <Plus className="h-4 w-4" /> Add New Student
                  </Button>
                )}
              </div>

              <Card className="p-3.5 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student name, father's name, class, or admission no..."
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Printed">Printed</option>
                </select>
              </Card>

              <Card className="overflow-hidden">
                {filteredStudents.length === 0 ? (
                  <EmptyState
                    title="No Students Found"
                    description="Add your first student entry or adjust your search filter."
                    action={
                      access.canAddStudents ? (
                        <Button size="sm" variant="primary" onClick={openAddModal}>
                          <Plus className="h-4 w-4" /> Add Student
                        </Button>
                      ) : undefined
                    }
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Student</th>
                          <th className="px-4 py-3">Father&apos;s Name</th>
                          <th className="px-4 py-3">Class / Roll</th>
                          <th className="px-4 py-3">Admission No.</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredStudents.map((stu) => (
                          <tr key={stu.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={stu.photoUrl}
                                  alt={stu.studentName}
                                  className="h-9 w-8 rounded-lg object-cover border border-slate-200"
                                />
                                <div>
                                  <p className="font-semibold text-slate-900">{stu.studentName}</p>
                                  <p className="text-[11px] text-slate-500">{stu.mobile || 'No mobile'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-700">{stu.fatherName}</td>
                            <td className="px-4 py-3 text-slate-700">
                              {stu.className}-{stu.section} • Roll {stu.rollNumber}
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-600">{stu.admissionNumber}</td>
                            <td className="px-4 py-3">
                              <Badge variant={statusBadgeVariant(stu.status)}>{stu.status}</Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => setPreviewStudent(stu)}
                                >
                                  <Eye className="h-3.5 w-3.5" /> 3D Card
                                </Button>
                                {access.canEditStudents && (
                                  <Button
                                    size="xs"
                                    variant="primary"
                                    onClick={() => openEditModal(stu)}
                                  >
                                    <Edit2 className="h-3.5 w-3.5" /> Edit / Fix
                                  </Button>
                                )}
                                {access.canApproveStudents && stu.status === 'Pending Approval' && (
                                  <Button
                                    size="xs"
                                    variant="success"
                                    onClick={() => {
                                      bulkUpdateStudentStatus([stu.id], 'Approved', `${school.name} Panel`);
                                      toast('Student Approved', { variant: 'success' });
                                    }}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {tab === 'designer' && access.canEditIDCardDesign && (
            <IDCardDesigner initialTemplateId={school.assignedTemplateId} lockedSchoolId={school.id} />
          )}

          {tab === 'print' && access.canPreviewPrintSheets && (
            <PrintCenterModule schoolScopeId={school.id} />
          )}
        </motion.main>
      </div>

      {/* 3D ID Card Preview Modal */}
      <Modal
        open={Boolean(previewStudent)}
        onClose={() => setPreviewStudent(null)}
        title={previewStudent ? `${previewStudent.studentName} — 3D ID Card` : 'ID Card Preview'}
        maxWidth="max-w-lg"
      >
        {previewStudent && (
          <div className="flex flex-col items-center gap-4 py-2">
            <FlippableIDCard
              template={template}
              data={buildCardDataFromStudent(previewStudent, school)}
              maxWidth={380}
              verticalMaxWidth={220}
            />
            {access.canEditStudents && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const target = previewStudent;
                  setPreviewStudent(null);
                  openEditModal(target);
                }}
              >
                <Edit2 className="h-3.5 w-3.5" /> Found a Mistake? Edit Details (FREE)
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Add Student / Fix Mistake Modal with Live 3D Preview & Photo Upload */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editingStudent
            ? `Edit / Fix Mistake — ${editingStudent.studentName} (FREE ₹0)`
            : `Add New Student — ${school.name}`
        }
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveStudent} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-7 grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel required>Student Full Name</FieldLabel>
                <input
                  required
                  value={form.studentName}
                  onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                  className={inputClass}
                  placeholder="e.g., Aarav Mishra"
                />
              </div>
              <div>
                <FieldLabel required>Father&apos;s Name</FieldLabel>
                <input
                  required
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  className={inputClass}
                  placeholder="e.g., Rajesh Mishra"
                />
              </div>
              <div>
                <FieldLabel>Mother&apos;s Name</FieldLabel>
                <input
                  value={form.motherName}
                  onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <FieldLabel required>Class</FieldLabel>
                  <input
                    required
                    value={form.className}
                    onChange={(e) => setForm({ ...form, className: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel required>Section</FieldLabel>
                  <input
                    required
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <FieldLabel required>Roll Number</FieldLabel>
                <input
                  required
                  value={form.rollNumber}
                  onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel required>Admission No.</FieldLabel>
                <input
                  required
                  value={form.admissionNumber}
                  onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel required>Date of Birth</FieldLabel>
                <input
                  type="date"
                  required
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Blood Group</FieldLabel>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className={inputClass}
                >
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>Mobile Number</FieldLabel>
                <input
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className={inputClass}
                  placeholder="+91 98390..."
                />
              </div>
              <div>
                <FieldLabel>Address</FieldLabel>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Right column: Photo Upload + Live 3D Card Preview */}
            <div className="md:col-span-5 flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="w-full flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-brand-600" /> Live ID Preview
                </span>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => photoInputRef.current?.click()}
                >
                  <Upload className="h-3 w-3" /> {form.photoUrl ? 'Change Photo' : 'Upload Photo'}
                </Button>
              </div>

              <FlippableIDCard
                template={template}
                data={liveModalCardData}
                maxWidth={275}
                verticalMaxWidth={165}
              />

              <p className="text-[10px] text-slate-500 text-center">
                {editingStudent
                  ? 'Editing mistakes is 100% FREE (₹0) and updates the print batch automatically.'
                  : 'New student will be added directly to your school ID card list.'}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <CheckCircle2 className="h-4 w-4" />
              {editingStudent ? 'Save Changes (FREE)' : 'Add Student'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
