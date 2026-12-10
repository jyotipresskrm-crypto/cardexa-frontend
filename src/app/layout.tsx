import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProviders } from './providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CARDEXA — Identity Management Platform',
  description:
    'Professional ID Card Management SaaS Platform for printing presses managing schools, student data collection, CR80 card design, and A4 batch printing.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-[#F8FAFC] text-slate-900 min-h-screen">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
