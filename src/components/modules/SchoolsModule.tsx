'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Copy,
  MessageCircle,
  ExternalLink,
  Edit2,
  Building2,
  CheckCircle2,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';
import { School, SchoolPanelAccess } from '@/types';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useWalletStore } from '@/stores/useWalletStore';
import { useActiveAdminId } from '@/services/auth/useActiveTenant';
import { DEFAULT_SCHOOL_PANEL_ACCESS } from '@/services/api/mockData';
import { useToast } from '@/components/ui/ToastProvider';
import { SVGCardRenderer, buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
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
import { buildWhatsAppLink, generateSecureCode, getInitials } from '@/lib/utils';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';

const PANEL_ACCESS_OPTIONS: { key: keyof SchoolPanelAccess; label: string }[] = [
  { key: 'enabled', label: 'Enable Dedicated School Panel' },
  { key: 'canViewStudents', label: 'View School Students' },
  { key: 'canAddStudents', label: 'Add New Students' },
  { key: 'canEditStudents', label: 'Edit Existing Students' },
  { key: 'canApproveStudents', label: 'Approve / Reject Submissions' },
  { key: 'canEditIDCardDesign', label: 'Edit Assigned ID Card Design' },
  { key: 'canPreviewPrintSheets', label: 'Preview A4 Print Sheets' },
  { key: 'canExportData', label: 'Export Student CSV' },
];

export function SchoolsModule({
  basePath,
  adminScopeId,
  canAdd = true,
  canEdit = true,
}: {
  basePath: '/owner' | '/admin' | '/sub-admin';
  adminScopeId?: string;
  canAdd?: boolean;
  canEdit?: boolean;
}) {
  const activeAdminId = useActiveAdminId();
  const admins = useWalletStore((s) => s.admins);
  const schools = useSchoolStore((s) => s.schools);
  const createSchool = useSchoolStore((s) => s.createSchool);
  const updateSchool = useSchoolStore((s) => s.updateSchool);
  const templates = useTemplateStore((s) => s.templates);
  const { toast } = useToast();
  const copyToClipboard = useCopyToClipboard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<School | null>(null);

  const [form, setForm] = useState({
    name: '',
    code: '',
    address: '',
    principalName: '',
    contactNumber: '',
    email: '',
    academicSession: '2026-27',
    assignedTemplateId: templates[0]?.id || 'tpl-school-classic',
    logoColor: '#4338CA',
    panelAccess: { ...DEFAULT_SCHOOL_PANEL_ACCESS } as SchoolPanelAccess,
  });

  const filtered = useMemo(() => {
    return schools.filter((s) => {
      if (adminScopeId && s.adminId !== adminScopeId) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (
        search &&
        !`${s.name} ${s.code} ${s.principalName} ${s.address}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [adminScopeId, schools, search, statusFilter]);

  const sampleData = buildCardDataFromStudent();

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      code: `SCH-${generateSecureCode(4)}`,
      address: '',
      principalName: '',
      contactNumber: '',
      email: '',
      academicSession: '2026-27',
      assignedTemplateId: templates[0]?.id || 'tpl-school-classic',
      logoColor: '#4338CA',
      panelAccess: { ...DEFAULT_SCHOOL_PANEL_ACCESS },
    });
    setModalOpen(true);
  };

  const openEdit = (sch: School) => {
    setEditing(sch);
    setForm({
      name: sch.name,
      code: sch.code,
      address: sch.address,
      principalName: sch.principalName,
      contactNumber: sch.contactNumber,
      email: sch.email,
      academicSession: sch.academicSession,
      assignedTemplateId: sch.assignedTemplateId,
      logoColor: sch.logoColor,
      panelAccess: { ...sch.panelAccess },
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      await updateSchool(editing.id, { ...form });
      toast('School Profile & Template Updated', {
        description: `${form.name} now uses the selected ID template and updated School Panel permissions.`,
        variant: 'success',
      });
    } else {
      const initials = getInitials(form.name, 'SC');
      const resolvedAdminId =
        adminScopeId || activeAdminId || (basePath === '/owner' ? admins[0]?.id : undefined);
      if (!resolvedAdminId) {
        toast('Admin Required', {
          description: 'No active printing press admin found to assign this school.',
          variant: 'error',
        });
        return;
      }
      const created = await createSchool({
        adminId: resolvedAdminId,
        name: form.name.trim(),
        code: form.code.trim(),
        logoText: initials || 'SC',
        logoColor: form.logoColor,
        address: form.address.trim(),
        principalName: form.principalName.trim(),
        contactNumber: form.contactNumber.trim(),
        email: form.email.trim(),
        academicSession: form.academicSession,
        assignedTemplateId: form.assignedTemplateId,
        status: 'Active',
        panelAccess: form.panelAccess,
      });
      toast('School & Dedicated School Panel Created', {
        description: `${created.name} panel is live at /school-panel/${created.id}`,
        variant: 'success',
      });
    }
    setModalOpen(false);
  };

  const copyPortalLink = (sch: School) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://cardexa.com';
    const url = `${origin}/school/form/${sch.formToken}`;
    copyToClipboard(url, 'School Form Link Copied');
  };

  const shareWhatsApp = (sch: School) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://cardexa.com';
    const url = `${origin}/school/form/${sch.formToken}`;
    const text = `Hello ${sch.principalName}, please submit student ID card entries for ${sch.name} (${sch.academicSession}) using your secure CARDEXA portal link: ${url}`;
    window.open(buildWhatsAppLink(sch.contactNumber, text), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schools Management"
        description="Manage multiple schools, visually assign ID templates, and control each school's dedicated panel access."
        actions={
          canAdd ? (
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Register School
            </Button>
          ) : undefined
        }
      />

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by school name, code, principal, or city..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputClass} sm:w-44`}
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No schools found"
          description="Register a new school or adjust your search filter."
          action={
            canAdd ? (
              <Button variant="primary" onClick={openCreate}>
                <Plus className="h-4 w-4" /> Register School
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((sch, idx) => {
            const tpl = templates.find((t) => t.id === sch.assignedTemplateId);
            return (
              <div
                key={sch.id}
                className="animate-fadeUp"
                style={{ animationDelay: `${Math.min(idx, 12) * 40}ms` }}
              >
                <Card className="p-5 flex flex-col justify-between gap-4 hover:shadow-card-hover transition-shadow h-full">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white shrink-0"
                          style={{ backgroundColor: sch.logoColor }}
                        >
                          {sch.logoText}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 truncate">{sch.name}</h3>
                          <p className="text-xs text-slate-500">
                            {sch.code} • Session {sch.academicSession}
                          </p>
                        </div>
                      </div>
                      <Badge variant={statusBadgeVariant(sch.status)}>{sch.status}</Badge>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-slate-600 bg-slate-50 rounded-xl p-3">
                      <div>
                        <span className="text-slate-400 block">Principal</span>
                        <span className="font-medium text-slate-800">{sch.principalName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Students</span>
                        <span className="font-semibold text-slate-900">{sch.totalStudents}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Assigned Template</span>
                        <span className="font-medium text-brand-700 truncate block">
                          {tpl?.name || 'Default'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">School Panel</span>
                        <span className="font-semibold text-emerald-700">
                          {sch.panelAccess.enabled
                            ? sch.panelAccess.canEditIDCardDesign
                              ? 'Active (+Design)'
                              : 'Active'
                            : 'Disabled'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                      <Button size="xs" variant="outline" onClick={() => copyPortalLink(sch)}>
                        <Copy className="h-3.5 w-3.5" />
                        Form Link
                      </Button>
                      <Button size="xs" variant="outline" onClick={() => shareWhatsApp(sch)}>
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                        WhatsApp
                      </Button>
                      <Link
                        href={`/school-panel/${sch.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-accent-200 bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700 hover:bg-accent-100"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        School Panel
                      </Link>
                      <Link
                        href={`/school/form/${sch.formToken}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Form
                      </Link>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {canEdit && (
                        <Button size="xs" variant="ghost" onClick={() => openEdit(sch)}>
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      )}
                      {basePath === '/admin' && (
                        <Link
                          href={`/admin/schools/${sch.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                        >
                          <Building2 className="h-3.5 w-3.5" />
                          Manage
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {/* Register / Edit School Modal with Visual Template Gallery + School Panel Permissions */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit School Profile, Template & Panel Access' : 'Register New School'}
        description="Pick an ID card template visually and decide what features this school's dedicated panel can access."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel required>School Name</FieldLabel>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="City Montessori Academy"
              />
            </div>
            <div>
              <FieldLabel required>School Code</FieldLabel>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel required>Principal Name</FieldLabel>
              <input
                required
                value={form.principalName}
                onChange={(e) => setForm({ ...form, principalName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel required>Contact Number</FieldLabel>
              <input
                required
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel required>Email</FieldLabel>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <FieldLabel required>Session</FieldLabel>
                <input
                  required
                  value={form.academicSession}
                  onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Brand Color</FieldLabel>
                <input
                  type="color"
                  value={form.logoColor}
                  onChange={(e) => setForm({ ...form, logoColor: e.target.value })}
                  className="h-10 w-full rounded-xl border border-slate-200 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <FieldLabel required>School Address</FieldLabel>
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass}
            />
          </div>

          {/* VISUAL ASSIGNED ID CARD TEMPLATE GALLERY */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <FieldLabel>Assigned ID Card Template (Click any template to apply)</FieldLabel>
              <Badge variant="info">{templates.length} templates available</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 max-h-72 overflow-y-auto pr-1">
              {templates.map((tpl) => {
                const selected = form.assignedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setForm({ ...form, assignedTemplateId: tpl.id })}
                    className={`relative rounded-xl border p-2.5 text-left transition flex flex-col items-center gap-2 ${
                      selected
                        ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50'
                    }`}
                  >
                    {selected && (
                      <CheckCircle2 className="h-4 w-4 text-brand-600 absolute top-2 right-2" />
                    )}
                    <div
                      className="rounded overflow-hidden shadow-sm border border-slate-200 bg-white"
                      style={{
                        width: tpl.orientation === 'vertical' ? '68px' : '140px',
                        aspectRatio: tpl.orientation === 'vertical' ? '54 / 85.6' : '85.6 / 54',
                      }}
                    >
                      <SVGCardRenderer
                        template={tpl}
                        side="front"
                        data={{
                          ...sampleData,
                          schoolName: form.name || sampleData.schoolName,
                          schoolLogoColor: form.logoColor,
                        }}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="w-full text-center">
                      <p className="text-[11px] font-bold text-slate-900 truncate">{tpl.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {tpl.orientation} • {tpl.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DEDICATED SCHOOL PANEL ACCESS CONTROLS (Admin decides access!) */}
          {basePath !== '/owner' && (
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-2.5">
                <ShieldCheck className="h-4 w-4 text-brand-600" />
                <span className="text-xs font-bold text-slate-900">
                  Dedicated School Panel Permissions (Admin Controlled)
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {PANEL_ACCESS_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50"
                  >
                    <span>{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={form.panelAccess[opt.key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          panelAccess: {
                            ...form.panelAccess,
                            [opt.key]: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editing ? 'Save Profile & Apply Template' : 'Register School & Create Panel'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
