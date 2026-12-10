import React from 'react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F8FAFC] py-10 px-4">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-lg shadow-sm">
            C
          </div>
          <div>
            <span className="block text-xl font-bold tracking-tight text-slate-900 leading-none">
              CARDEXA
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
              Identity Management Platform
            </span>
          </div>
        </Link>
        {children}
      </div>
    </div>
  );
}
