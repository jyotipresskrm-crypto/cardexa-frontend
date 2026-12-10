'use client';

import React, { useMemo, useState, useRef } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  Printer,
  Eye,
  Edit2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Student, StudentStatus } from '@/types';
import { useMockStore } from '@/services/api/mockStore';
import { useToast } from '@/components/ui/ToastProvider';
import { exportToCSV } from '@/lib/utils';
import { makeStudentAvatar } from '@/services/api/mockData';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  inputClass,
  statusBadgeVariant,
} from '@/components/ui/Primitives';

export function StudentsModule({
  basePath,
  adminScopeId,
  canAdd = true,
  canEdit = true,
  canApprove = true,
}: {
  basePath: '/owner' | '/admin' | '/sub-admin';
  adminScopeId?: string;
  canAdd?: boolean;
  canEdit?: boolean;
  canApprove?: boolean;
}) {
  const {
    students,
    schools,
    templates,
    submitNewStudent,
    updateStudent,
    bulkUpdateStudentStatus,
  } = useMockStore();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'name'>('newest');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewStudent, setPreviewStudent] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  const scopedSchools = adminScopeId
    ? schools.filter((s) => s.adminId === adminScopeId)
    : schools;

  const [form, setForm] = useState({
    schoolId: scopedSchools[0]?.id || schools[0]?.id || '',
    studentName: '',
    fatherName: '',
    className: 'Class 8',
    section: 'A',
    rollNumber: '',
    admissionNumber: '',
    dob: '2013-06-15',
    bloodGroup: 'B+',
    mobile: '',
    address: '',
  });

  const filtered = useMemo(() => {
    const list = students.filter((s) => {
      if (adminScopeId && s.adminId !== adminScopeId) return false;
      if (schoolFilter !== 'all' && s.schoolId !== schoolFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (search) {
        const schoolName = schools.find((sc) => sc.id === s.schoolId)?.name || '';
        const haystack = `${s.studentName} ${s.rollNumber} ${s.className} ${s.admissionNumber} ${schoolName}`.toLowerCase();
        if (!haystack.includes(search.toLowerCase())) return false;
      }
      return true;
    });
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.studentName.localeCompare(b.studentName));
    }
    return [...list].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [adminScopeId, schoolFilter, schools, search, sortBy, statusFilter, students]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = paginated.map((s) => s.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const handleBulkStatus = (status: StudentStatus) => {
    if (!selectedIds.length) return;
    bulkUpdateStudentStatus(selectedIds, status, 'Admin');
    toast(`Updated ${selectedIds.length} Student Records`, {
      description: `Marked as ${status}. Zero additional wallet charge.`,
      variant: 'success',
    });
    setSelectedIds([]);
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      schoolId: scopedSchools[0]?.id || schools[0]?.id || '',
      studentName: '',
      fatherName: '',
      className: 'Class 8',
      section: 'A',
      rollNumber: '',
      admissionNumber: `ADM-26-${Math.floor(1000 + Math.random() * 8999)}`,
      dob: '2013-06-15',
      bloodGroup: 'B+',
      mobile: '',
      address: '',
    });
    setFormOpen(true);
  };

  const openEditModal = (stu: Student) => {
    setEditingStudent(stu);
    setForm({
      schoolId: stu.schoolId,
      studentName: stu.studentName,
      fatherName: stu.fatherName,
      className: stu.className,
      section: stu.section,
      rollNumber: stu.rollNumber,
      admissionNumber: stu.admissionNumber,
      dob: stu.dob,
      bloodGroup: stu.bloodGroup || 'B+',
      mobile: stu.mobile || '',
      address: stu.address || '',
    });
    setFormOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      updateStudent(
        editingStudent.id,
        {
          studentName: form.studentName,
          fatherName: form.fatherName,
          className: form.className,
          section: form.section,
          rollNumber: form.rollNumber,
          dob: form.dob,
          bloodGroup: form.bloodGroup,
          mobile: form.mobile,
          address: form.address,
        },
        'Admin'
      );
      toast('Student Updated (FREE — ₹0)', {
        description: 'Editing existing student details never deducts wallet balance.',
        variant: 'success',
      });
      setFormOpen(false);
    } else {
      const initials = form.studentName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const res = submitNewStudent({
        schoolId: form.schoolId,
        studentName: form.studentName,
        fatherName: form.fatherName,
        className: form.className,
        section: form.section,
        rollNumber: form.rollNumber,
        admissionNumber: form.admissionNumber,
        dob: form.dob,
        bloodGroup: form.bloodGroup,
        mobile: form.mobile,
        address: form.address,
        academicSession: '2026-27',
        photoUrl: makeStudentAvatar(initials || 'ST', '#4338CA'),
        submittedBy: 'Admin Manual',
      });
      if (!res.success) {
        toast('Could Not Add Student', { description: res.error, variant: 'error' });
        return;
      }
      toast('Student Added (-₹2 Once)', {
        description: `${form.studentName} added. ₹${res.chargedAmount} deducted once from wallet.`,
        variant: 'success',
      });
      setFormOpen(false);
    }
  };

  const handleCSVExport = () => {
    exportToCSV(
      'cardexa-students.csv',
      filtered.map((s) => ({
        SubmissionRef: s.submissionRef,
        Name: s.studentName,
        FatherName: s.fatherName,
        Class: s.className,
        Section: s.section,
        RollNo: s.rollNumber,
        AdmissionNo: s.admissionNumber,
        School: schools.find((sc) => sc.id === s.schoolId)?.name || '',
        Status: s.status,
        PrintStatus: s.printStatus,
        SubmittedAt: s.submittedAt,
      }))
    );
    toast('CSV Exported', { description: `Exported ${filtered.length} student records.`, variant: 'info' });
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        toast('CSV Import Failed', { description: 'CSV needs a header row and at least one student row.', variant: 'error' });
        return;
      }
      let added = 0;
      const defaultSchoolId = scopedSchools[0]?.id || schools[0]?.id;
      lines.slice(1, 11).forEach((line, idx) => {
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        if (!cols[0]) return;
        const res = submitNewStudent({
          schoolId: defaultSchoolId,
          studentName: cols[0],
          fatherName: cols[1] || 'Guardian Name',
          className: cols[2] || 'Class 8',
          section: cols[3] || 'A',
          rollNumber: cols[4] || String(idx + 50),
          admissionNumber: cols[5] || `CSV-26-${Date.now().toString().slice(-4)}-${idx}`,
          dob: cols[6] || '2013-01-01',
          bloodGroup: cols[7] || 'O+',
          academicSession: '2026-27',
          photoUrl: makeStudentAvatar(cols[0].slice(0, 2).toUpperCase(), '#6D28D9'),
          submittedBy: 'CSV Import',
        });
        if (res.success) added += 1;
      });
      toast('CSV Import Complete', {
        description: `Imported ${added} new student(s). Charged ₹2 once per new unique student.`,
        variant: 'success',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Management"
        description="Verify submissions, edit records free of charge, bulk approve, or export to CSV."
        actions={
          <>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv"
              onChange={handleCSVImport}
              className="hidden"
            />
            {canAdd && (
              <Button variant="outline" size="sm" onClick={() => csvInputRef.current?.click()}>
                <Upload className="h-4 w-4" />
                Import CSV
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleCSVExport}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            {canAdd && (
              <Button variant="primary" size="sm" onClick={openAddModal}>
                <Plus className="h-4 w-4" />
                Add Student
              </Button>
            )}
          </>
        }
      />

      {/* Search & Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, roll no, class, or school..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <select
            value={schoolFilter}
            onChange={(e) => {
              setSchoolFilter(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} md:col-span-3`}
          >
            <option value="all">All Schools</option>
            {scopedSchools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} md:col-span-2`}
          >
            <option value="all">All Statuses</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Printed">Printed</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'name')}
            className={`${inputClass} md:col-span-2`}
          >
            <option value="newest">Sort: Newest</option>
            <option value="name">Sort: Name A–Z</option>
          </select>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-50 border border-brand-200 px-4 py-2.5">
            <span className="text-xs font-semibold text-brand-900">
              {selectedIds.length} student(s) selected
            </span>
            <div className="flex flex-wrap gap-2">
              {canApprove && (
                <>
                  <Button size="xs" variant="success" onClick={() => handleBulkStatus('Approved')}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Bulk Approve
                  </Button>
                  <Button size="xs" variant="danger" onClick={() => handleBulkStatus('Rejected')}>
                    <XCircle className="h-3.5 w-3.5" /> Bulk Reject
                  </Button>
                </>
              )}
              <Link
                href={`${basePath}/print-center`}
                className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-navy-800"
              >
                <Printer className="h-3.5 w-3.5" /> Send to Print Center
              </Link>
            </div>
          </div>
        )}
      </Card>

      {/* Students Table */}
      <Card className="overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching student records"
              description="Adjust your search filters or add a new student record."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={
                        paginated.length > 0 &&
                        paginated.every((s) => selectedIds.includes(s.id))
                      }
                      onChange={toggleAllVisible}
                      className="rounded border-slate-300 text-brand-600"
                    />
                  </th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">School</th>
                  <th className="px-4 py-3">Class / Roll</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Print</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((stu) => {
                  const sch = schools.find((s) => s.id === stu.schoolId);
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(stu.id)}
                          onChange={() => toggleSelect(stu.id)}
                          className="rounded border-slate-300 text-brand-600"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={stu.photoUrl}
                            alt={stu.studentName}
                            className="h-9 w-8 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{stu.studentName}</p>
                            <p className="text-xs text-slate-500">
                              {stu.admissionNumber} • {stu.fatherName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 font-medium">
                        {sch?.name || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {stu.className}-{stu.section}
                        </span>{' '}
                        • Roll {stu.rollNumber}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusBadgeVariant(stu.status)}>{stu.status}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusBadgeVariant(stu.printStatus)}>
                          {stu.printStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => {
                              setPreviewStudent(stu);
                            }}
                            title="Preview ID Card"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Card
                          </Button>
                          {canEdit && (
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => openEditModal(stu)}
                              title="Edit Student (Free)"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          )}
                          {basePath === '/admin' && (
                            <Link
                              href={`/admin/students/${stu.id}`}
                              className="rounded-lg px-2 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-50"
                            >
                              Details
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <span>
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of{' '}
            {filtered.length} students
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              size="xs"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-2 font-semibold text-slate-700">
              {page} / {totalPages}
            </span>
            <Button
              size="xs"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* ID Card Preview Modal */}
      <Modal
        open={Boolean(previewStudent)}
        onClose={() => setPreviewStudent(null)}
        title={previewStudent ? `ID Card Preview — ${previewStudent.studentName}` : 'Preview'}
        description="Exact CR80 SVG preview using the school's assigned template."
      >
        {previewStudent && (() => {
          const sch = schools.find((s) => s.id === previewStudent.schoolId);
          const tpl =
            templates.find((t) => t.id === sch?.assignedTemplateId) || templates[0];
          return (
            <div className="space-y-4">
              <div className="flex justify-center py-2">
                <FlippableIDCard
                  template={tpl}
                  data={buildCardDataFromStudent(previewStudent, sch)}
                  maxWidth={400}
                  verticalMaxWidth={230}
                />
              </div>
              <div className="flex items-center justify-end pt-2 border-t border-slate-100">
                {canApprove && previewStudent.status !== 'Approved' && (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      bulkUpdateStudentStatus([previewStudent.id], 'Approved', 'Admin');
                      setPreviewStudent(null);
                      toast('Student Approved', { variant: 'success' });
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Record
                  </Button>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Add / Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? 'Edit Student Record (FREE — ₹0)' : 'Add Student Manually (₹2 Once)'}
        description={
          editingStudent
            ? 'Updating an existing student record never triggers a wallet deduction.'
            : 'Submitting a new unique student deducts ₹2 once from the Admin wallet.'
        }
      >
        <form onSubmit={handleSaveStudent} className="space-y-3.5">
          {!editingStudent && (
            <div>
              <FieldLabel required>School</FieldLabel>
              <select
                value={form.schoolId}
                onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
                className={inputClass}
              >
                {scopedSchools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel required>Student Name</FieldLabel>
              <input
                required
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel required>Father&apos;s Name</FieldLabel>
              <input
                required
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                className={inputClass}
              />
            </div>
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
              <FieldLabel required>Admission Number</FieldLabel>
              <input
                required
                disabled={Boolean(editingStudent)}
                value={form.admissionNumber}
                onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })}
                className={`${inputClass} ${editingStudent ? 'bg-slate-50 text-slate-500' : ''}`}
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
              <input
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Emergency Mobile</FieldLabel>
            <input
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingStudent ? 'Save Changes (₹0)' : 'Create Student (-₹2)'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
