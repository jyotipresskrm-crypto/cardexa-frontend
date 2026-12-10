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
import { useMockStore } from '@/services/api/mockStore';
import { useToast } from '@/components/ui/ToastProvider';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import { Badge, Button, Card, FieldLabel, inputClass } from '@/components/ui/Primitives';
import { makeStudentAvatar } from '@/services/api/mockData';

export default function SchoolDataEntryPortalPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token || 'CMA-LKO-2026-TOKEN';
  const { schools, templates, submitNewStudent, settings } = useMockStore();
  const { toast } = useToast();

  const school = schools.find((s) => s.formToken === token) || schools[0];
  const template =
    templates.find((t) => t.id === school?.assignedTemplateId) || templates[0];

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
    address: '',
    mobile: '',
    customNote: '',
  });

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
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Invalid File', { description: 'Please upload a JPG or PNG image.', variant: 'error' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('File Too Large', { description: 'Maximum allowed photo size is 5 MB.', variant: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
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
        makeStudentAvatar(
          (form.studentName || 'ST')
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          '#4338CA'
        ),
    },
    school
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!form.studentName.trim() || !form.fatherName.trim() || !form.rollNumber.trim() || !form.admissionNumber.trim()) {
      setSubmitError('Please fill Student Name, Father’s Name, Roll Number, and Admission Number.');
      return;
    }

    const res = submitNewStudent({
      schoolId: school.id,
      studentName: form.studentName.trim(),
      fatherName: form.fatherName.trim(),
      motherName: form.motherName.trim() || undefined,
      className: form.className,
      section: form.section,
      rollNumber: form.rollNumber.trim(),
      admissionNumber: form.admissionNumber.trim(),
      dob: form.dob,
      bloodGroup: form.bloodGroup,
      address: form.address.trim() || undefined,
      mobile: form.mobile.trim() || undefined,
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
              Token: {school.formToken}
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

              <div className="grid gap-4 sm:grid-cols-2">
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
                  <FieldLabel>Mother&apos;s Name (optional)</FieldLabel>
                  <input
                    value={form.motherName}
                    onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                    className={inputClass}
                    placeholder="e.g., Sunita Mishra"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel required>Class</FieldLabel>
                    <input
                      required
                      value={form.className}
                      onChange={(e) => setForm({ ...form, className: e.target.value })}
                      className={inputClass}
                      placeholder="Class 8"
                    />
                  </div>
                  <div>
                    <FieldLabel required>Section</FieldLabel>
                    <input
                      required
                      value={form.section}
                      onChange={(e) => setForm({ ...form, section: e.target.value })}
                      className={inputClass}
                      placeholder="A"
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
                    placeholder="24"
                  />
                </div>
                <div>
                  <FieldLabel required>Admission Number</FieldLabel>
                  <input
                    required
                    value={form.admissionNumber}
                    onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })}
                    className={inputClass}
                    placeholder="CMA-26-0999"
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
                  <FieldLabel>Blood Group (optional)</FieldLabel>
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
                  <FieldLabel>Emergency Mobile (optional)</FieldLabel>
                  <input
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className={inputClass}
                    placeholder="+91 98390 11223"
                  />
                </div>
                <div>
                  <FieldLabel>Address (optional)</FieldLabel>
                  <input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className={inputClass}
                    placeholder="Gomti Nagar, Lucknow"
                  />
                </div>
                <div>
                  <FieldLabel>School Name (Locked)</FieldLabel>
                  <input value={school.name} disabled className={`${inputClass} bg-slate-50 text-slate-500`} />
                </div>
                <div>
                  <FieldLabel>Academic Session</FieldLabel>
                  <input value={school.academicSession} disabled className={`${inputClass} bg-slate-50 text-slate-500`} />
                </div>
              </div>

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
