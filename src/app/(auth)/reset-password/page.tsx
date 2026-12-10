'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { Button, Card, FieldLabel, inputClass } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/ToastProvider';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    toast('Password Updated', {
      description: 'Your new password is ready. Please sign in to continue.',
      variant: 'success',
    });
    router.push('/login');
  };

  return (
    <Card className="p-7">
      <h1 className="text-xl font-bold text-slate-900">Set New Password</h1>
      <p className="mt-1 text-xs text-slate-500">
        Choose a strong password for your CARDEXA account.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <FieldLabel required>New Password</FieldLabel>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="Minimum 8 characters"
          />
        </div>
        <div>
          <FieldLabel required>Confirm Password</FieldLabel>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
            placeholder="Re-enter password"
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <Button type="submit" variant="primary" size="lg" className="w-full">
          <KeyRound className="h-4 w-4" />
          Update Password
        </Button>
      </form>
    </Card>
  );
}
