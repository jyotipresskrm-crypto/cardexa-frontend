'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MailCheck, RefreshCw } from 'lucide-react';
import { Button, Card } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/ToastProvider';

export default function VerifyEmailPage() {
  const { toast } = useToast();
  const [resent, setResent] = useState(false);

  return (
    <Card className="p-7 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <MailCheck className="h-6 w-6" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-slate-900">Verify Your Email Address</h1>
        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
          We&apos;ve queued a verification link to your registered press email. Once verified and
          activated by the Platform Owner, you can start onboarding schools.
        </p>
      </div>
      <div className="flex flex-col gap-2 pt-2">
        <Button
          variant="outline"
          onClick={() => {
            setResent(true);
            toast('Verification Email Resent', { variant: 'info' });
          }}
        >
          <RefreshCw className="h-4 w-4" />
          {resent ? 'Verification Link Resent' : 'Resend Verification Email'}
        </Button>
        <Link
          href="/login"
          className="rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition"
        >
          Proceed to Sign In
        </Link>
      </div>
    </Card>
  );
}
