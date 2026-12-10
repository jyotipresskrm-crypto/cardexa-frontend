'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, ArrowRight, ShieldCheck, Building2, Printer, Crown } from 'lucide-react';
import { UserRole } from '@/types';
import { useAuth } from '@/services/auth/authContext';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useToast } from '@/components/ui/ToastProvider';
import { Button, Card, FieldLabel, inputClass } from '@/components/ui/Primitives';

const loginSchema = z.object({
  identifier: z.string().min(4, 'Enter your email address or mobile number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { loginAsRole, getRoleHomePath } = useAuth();
  const schools = useSchoolStore((s) => s.schools);
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<'owner' | 'admin' | 'school'>('admin');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(schools[0]?.id || 'sch-1');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: 'aarav@sharmapress.in',
      password: 'demo-password-123',
      remember: true,
    },
  });

  const onSubmit = (values: LoginValues) => {
    loginAsRole(selectedRole as UserRole, values.identifier);
    toast('Signed in', {
      description:
        selectedRole === 'school'
          ? 'Opening your Dedicated School Panel.'
          : `Opening isolated ${selectedRole} panel.`,
      variant: 'success',
    });
    const nextParam =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('next')
        : null;
    if (nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')) {
      router.push(nextParam);
    } else if (selectedRole === 'school') {
      router.push(`/school-panel/${selectedSchoolId}`);
    } else {
      router.push(getRoleHomePath(selectedRole as UserRole));
    }
  };

  const quickFill = (role: 'owner' | 'admin' | 'school', email: string) => {
    setSelectedRole(role);
    setValue('identifier', email);
  };

  return (
    <Card className="p-7">
      <h1 className="text-xl font-bold text-slate-900">Sign in to CARDEXA</h1>
      <p className="mt-1 text-xs text-slate-500">
        Choose your portal below: Platform Owner, Printing Press Admin, or Linked School Panel.
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { role: 'owner' as const, label: 'Owner', sub: 'Platform', icon: Crown, email: 'owner@cardexa.com' },
          { role: 'admin' as const, label: 'Admin', sub: 'Print Press', icon: Printer, email: 'aarav@sharmapress.in' },
          {
            role: 'school' as const,
            label: 'School',
            sub: 'School Panel',
            icon: Building2,
            email: schools.find((s) => s.id === selectedSchoolId)?.email || 'office@cmalucknow.edu.in',
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = selectedRole === item.role;
          return (
            <button
              key={item.role}
              type="button"
              onClick={() => quickFill(item.role, item.email)}
              className={`rounded-xl border p-2.5 text-center transition flex flex-col items-center gap-1 ${
                active
                  ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="text-xs font-bold leading-none">{item.label}</span>
              <span className="text-[10px] text-slate-500">{item.sub}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        {selectedRole === 'school' && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-3 space-y-2">
            <FieldLabel required>Select Your Linked School</FieldLabel>
            <select
              value={selectedSchoolId}
              onChange={(e) => {
                setSelectedSchoolId(e.target.value);
                const sch = schools.find((s) => s.id === e.target.value);
                if (sch) setValue('identifier', sch.email);
              }}
              className={inputClass}
            >
              {schools.map((sch) => (
                <option key={sch.id} value={sch.id}>
                  {sch.name} ({sch.code})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-brand-800 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              View all entries, fix any student mistakes, and add new students directly.
            </p>
          </div>
        )}

        <div>
          <FieldLabel required>Email or Mobile Number</FieldLabel>
          <input
            {...register('identifier')}
            className={inputClass}
            placeholder="you@printingpress.in or school@domain.edu.in"
          />
          {errors.identifier && (
            <p className="mt-1 text-xs text-red-600">{errors.identifier.message}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Password <span className="text-red-500">*</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-brand-600 hover:text-brand-700"
            >
              Forgot password?
            </Link>
          </div>
          <input
            {...register('password')}
            type="password"
            className={inputClass}
            placeholder="••••••••"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            {...register('remember')}
            className="rounded border-slate-300 text-brand-600"
          />
          Remember me on this device
        </label>

        <Button type="submit" variant="primary" size="lg" className="w-full">
          <Lock className="h-4 w-4" />
          Sign In to {selectedRole === 'owner' ? 'Owner' : selectedRole === 'admin' ? 'Admin' : 'School'} Panel
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        New printing press?{' '}
        <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Request Admin Account
        </Link>
      </p>
    </Card>
  );
}
