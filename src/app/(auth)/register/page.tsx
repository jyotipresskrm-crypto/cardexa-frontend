'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus } from 'lucide-react';
import { useSystemStore } from '@/stores/useSystemStore';
import { useWalletStore } from '@/stores/useWalletStore';
import { useToast } from '@/components/ui/ToastProvider';
import { Button, Card, FieldLabel, inputClass } from '@/components/ui/Primitives';

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  pressName: z.string().min(2, 'Printing press name is required'),
  email: z.string().email('Valid email is required'),
  mobile: z.string().min(10, 'Valid mobile number is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const settings = useSystemStore((s) => s.settings);
  const createAdmin = useWalletStore((s) => s.createAdmin);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  if (!settings.allowPublicRegistration) {
    return (
      <Card className="p-7 text-center space-y-3">
        <h1 className="text-lg font-bold text-slate-900">Registration Disabled</h1>
        <p className="text-xs text-slate-600">
          Public registration is currently disabled by the Platform Owner. Please contact your
          administrator to provision an Admin account.
        </p>
        <Link href="/login" className="inline-block text-xs font-semibold text-brand-600">
          Return to Sign In
        </Link>
      </Card>
    );
  }

  const onSubmit = async (values: RegisterValues) => {
    await createAdmin({
      name: values.name,
      pressName: values.pressName,
      email: values.email,
      mobile: values.mobile,
      roleTitle: 'Platform Admin',
      status: 'Pending',
      walletBalance: 0,
    });
    toast('Registration Submitted', {
      description: 'Please verify your email address. Account status is Pending Owner approval.',
      variant: 'success',
    });
    router.push('/verify-email');
  };

  return (
    <Card className="p-7">
      <h1 className="text-xl font-bold text-slate-900">Register Printing Press</h1>
      <p className="mt-1 text-xs text-slate-500">
        Create your Admin account on CARDEXA. Accounts start in Pending status until verified.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5">
        <div>
          <FieldLabel required>Full Name</FieldLabel>
          <input {...register('name')} className={inputClass} placeholder="Aarav Sharma" />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <FieldLabel required>Printing Press Name</FieldLabel>
          <input {...register('pressName')} className={inputClass} placeholder="Sharma Digital Press" />
          {errors.pressName && <p className="mt-1 text-xs text-red-600">{errors.pressName.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel required>Email</FieldLabel>
            <input {...register('email')} type="email" className={inputClass} placeholder="you@press.in" />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <FieldLabel required>Mobile</FieldLabel>
            <input {...register('mobile')} className={inputClass} placeholder="+91 98390..." />
            {errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile.message}</p>}
          </div>
        </div>
        <div>
          <FieldLabel required>Password</FieldLabel>
          <input {...register('password')} type="password" className={inputClass} placeholder="Minimum 8 characters" />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
          <UserPlus className="h-4 w-4" />
          Create Account
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Already registered?{' '}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign In
        </Link>
      </p>
    </Card>
  );
}
