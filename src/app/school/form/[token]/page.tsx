'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Camera,
  Upload,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ZoomIn,
  Building2,
} from 'lucide-react';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useSystemStore } from '@/stores/useSystemStore';
import { useToast } from '@/components/ui/ToastProvider';
import { getInitials } from '@/lib/utils';
import { useImageUpload } from '@/hooks/useImageUpload';
import { studentFormSchema, StudentFormValues } from '@/features/students/studentSchema';
import { StudentFormFields } from '@/features/students/components/StudentFormFields';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import { Badge, Button, Card, EmptyState, FieldLabel, inputClass } from '@/components/ui/Primitives';
import { makeStudentAvatar } from '@/services/api/mockData';

export default function SchoolDataEntryPortalPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token || '';
  const schools = useSchoolStore((s) => s.schools);
  const templates = useTemplateStore((s) => s.templates);
  const submitNewStudent = useStudentStore((s) => s.submitNewStudent);
  const settings = useSystemStore((s) => s.settings);
  const { toast } = useToast();
  const handleImageUpload = useImageUpload({ maxSizeMb: 5 });

  const school = schools.find((s) => s.formToken === token);
  const template = school
    ? templates.find((t) => t.id === school.assignedTemplateId)
    : undefined;

  const [form, setForm] = useState<StudentFormValues & { customNote: string }>({
    studentName: '',
    fatherName: '',
    motherName: '',
    className: 'Class 8',
    section: 'A',
    rollNumber: '',
    admissionNumber: '',
    dob: '2013-08-15',
    bloodGroup: 'B+',
    address: '',
    mobile: '',
    customNote: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof StudentFormValues, string>>>({});

  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoZoom, setPhotoZoom] = useState<number>(1);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  if (!school || !template) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-3">
          <Building2 className="h-10 w-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">Invalid or Expired School Link</h1>
          <p className="text-xs text-slate-500">
            This student data-entry link is no longer valid. Please request a fresh link from your printing press.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to CARDEXA Home
          </Link>
        </Card>
      </div>
    );
  }

  const startCamera = async () => {
    setCameraError('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera is unavailable in this browser. Please upload a photo from device.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 480, height: 600 },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      setCameraError('Camera permission denied or no camera detected. You can upload from device instead.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 450;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      setPhotoUrl(canvas.toDataURL('image/jpeg', 0.9));
    }
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleImageUpload(e, setPhotoUrl);
  };

  const liveCardData = buildCardDataFromStudent(
    {
      studentName: form.studentName || 'Student Full Name',
      fatherName: form.fatherName || "Father's Name",
      className: form.className,
      section: form.section,
      rollNumber: form.rollNumber || '00',
      admissionNumber: form.admissionNumber || 'ADM-2026-000',
      dob: form.dob,
      bloodGroup: form.bloodGroup,
      mobile: form.mobile || '+91 98XXX XXXXX',
      academicSession: school?.academicSession || '2026-27',
      photoUrl:
        photoUrl ||
        makeStudentAvatar(getInitials(form.studentName, 'ST'), '#4338CA'),
    },
    school
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setFormErrors({});

    const parsed = studentFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof StudentFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof StudentFormValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFormErrors(nextErrors);
      setSubmitError('Please fill Student Name, Father’s Name, Roll Number, and Admission Number.');
      return;
    }

    const v = parsed.data;
    const res = await submitNewStudent({
      schoolId: school.id,
      studentName: v.studentName,
      fatherName: v.fatherName,
      motherName: v.motherName || undefined,
      className: v.className,
      section: v.section,
      rollNumber: v.rollNumber,
      admissionNumber: v.admissionNumber,
      dob: v.dob,
      bloodGroup: v.bloodGroup,
      address: v.address || undefined,
      mobile: v.mobile || undefined,
      academicSession: school.academicSession,
      photoUrl: liveCardData.photoUrl || '',
      submittedBy: 'School Portal',
    });

    if (!res.success || !res.student) {
      setSubmitError(res.error || 'Submission failed.');
      toast('Submission Blocked', { description: res.error, variant: 'error' });
      return;
    }

    setSubmittedRef(res.student.submissionRef);
    toast('Student Submitted for Approval', {
      description: `Ref ${res.student.submissionRef}. ₹${res.chargedAmount} deducted once from press wallet.`,
      variant: 'success',
    });
  };

  const resetForNextStudent = () => {
    setForm((prev) => ({
      ...prev,
      studentName: '',
      fatherName: '',
      motherName: '',
      rollNumber: '',
      admissionNumber: '',
      mobile: '',
      address: '',
      customNote: '',
    }));
    setPhotoUrl('');
    setSubmittedRef(null);
    setSubmitError('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      {/* Top School Portal Bar */}
      <header className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto max-w-4xl px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white shadow-sm"
              style={{ backgroundColor: school.logoColor }}
            >
              {school.logoText}
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">{school.name}</h1>
              <p className="text-xs text-slate-300">
                Student ID Card Data Entry Portal • Session {school.academicSession}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="info" className="bg-brand-600/20 text-brand-100 border-brand-500/30">
              Form Code: {school.formToken}
            </Badge>
            <Link
              href={`/school-panel/${school.id}`}
              className="inline-flex items-center gap-1 rounded-lg bg-navy-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-navy-700"
            >
              <Building2 className="h-3.5 w-3.5" /> School Panel
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        {submittedRef ? (
          <Card className="p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Student Record Submitted!</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              <strong>{form.studentName}</strong> has been added to{' '}
              <strong>Pending Approval</strong> and the printing press Admin has been notified.
            </p>
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 px-5 py-3 text-xs">
              <span>
                Reference ID: <strong className="font-mono text-brand-700">{submittedRef}</strong>
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span>
                Wallet Deduction: <strong className="text-slate-900">₹{settings.walletChargePerNewStudent} (Once)</strong>
              </span>
            </div>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={resetForNextStudent}>
                Add Another Student
              </Button>
              <Link
                href={`/school-panel/${school.id}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Open School Panel
              </Link>
            </div>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Student Details Form Card */}
            <Card className="p-6 space-y-5">
              <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Student Information</h2>
                  <p className="text-xs text-slate-500">
                    Fill details accurately — the Live 3D ID Card Preview below updates instantly.
                  </p>
                </div>
                <Badge variant="violet">Template: {template.name}</Badge>
              </div>

              <StudentFormFields
                values={form}
                onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
                errors={formErrors}
                lockedSchoolInfo={{ name: school.name, academicSession: school.academicSession }}
                gridClassName="grid gap-4 sm:grid-cols-2"
              />

              {/* Photo Upload & Live Camera Section */}
              <div className="pt-4 border-t border-slate-100">
                <FieldLabel required>Student Photograph</FieldLabel>
                <div className="mt-2 flex flex-col sm:flex-row items-start gap-4">
                  <div className="h-32 w-26 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={liveCardData.photoUrl}
                      alt="Student preview"
                      className="h-full w-full object-cover transition-transform"
                      style={{ transform: `scale(${photoZoom})` }}
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {photoUrl ? 'Replace Photo' : 'Upload from Device'}
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={startCamera}>
                        <Camera className="h-3.5 w-3.5" />
                        Capture Live Camera
                      </Button>
                      {photoUrl && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setPhotoUrl('')}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                          Remove
                        </Button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 max-w-xs">
                      <ZoomIn className="h-3.5 w-3.5 text-slate-500" />
                      <span className="text-xs text-slate-600">Crop Zoom:</span>
                      <input
                        type="range"
                        min={1}
                        max={1.6}
                        step={0.05}
                        value={photoZoom}
                        onChange={(e) => setPhotoZoom(Number(e.target.value))}
                        className="flex-1 accent-brand-600"
                      />
                    </div>

                    {cameraError && (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                        {cameraError}
                      </p>
                    )}

                    {cameraOpen && (
                      <div className="rounded-xl border border-slate-200 bg-navy-900 p-3 space-y-2 max-w-xs">
                        <video ref={videoRef} className="w-full rounded-lg" playsInline muted />
                        <div className="flex gap-2">
                          <Button type="button" size="sm" variant="primary" onClick={capturePhoto} className="flex-1">
                            Capture Photo
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={stopCamera}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* LIVE 3D FLIPPABLE ID CARD PREVIEW — DIRECTLY ABOVE THE SUBMIT BUTTON */}
            <Card className="p-6 border-brand-200 bg-gradient-to-b from-white to-brand-50/30">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-brand-600" />
                  Live 3D ID Card Preview (Click Card to Flip Front / Back)
                </h2>
                <p className="text-xs text-slate-500">
                  Updates automatically as you type or upload a photo. Exact CR80 layout (85.6 × 54 mm).
                </p>
              </div>

              <div className="py-4">
                <FlippableIDCard
                  template={template}
                  data={liveCardData}
                  maxWidth={420}
                  verticalMaxWidth={255}
                />
              </div>

              {submitError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  By submitting, you confirm the spelling and photograph match school records.
                </p>
                <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                  <CheckCircle2 className="h-4 w-4" />
                  Submit Student ID Entry
                </Button>
              </div>
            </Card>
          </form>
        )}
      </main>
    </div>
  );
}
