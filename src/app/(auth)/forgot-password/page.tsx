'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2 } from 'lucide-react';
import { Button, Card, FieldLabel, inputClass } from '@/components/ui/Primitives';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <Card className="p-7">
      {sent ? (
        <div className="text-center space-y-3 py-4">
          <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">Reset Link Sent</h1>
          <p className="text-xs text-slate-600">
            If an account matches <strong>{email}</strong>, password reset instructions have been sent.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/reset-password"
              className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Preview Reset Password Screen
            </Link>
            <Link href="/login" className="text-xs font-medium text-slate-500 hover:text-slate-700">
              Back to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <>
          <h1 className="text-xl font-bold text-slate-900">Forgot Password</h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your registered email address or mobile number to receive a reset link.
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <FieldLabel required>Email or Mobile</FieldLabel>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="aarav@sharmapress.in"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full">
              <Mail className="h-4 w-4" />
              Send Reset Instructions
            </Button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-500">
            <Link href="/login" className="font-semibold text-brand-600">
              Back to Sign In
            </Link>
          </p>
        </>
      )}
    </Card>
  );
}
