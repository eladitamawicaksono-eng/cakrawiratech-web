import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cakrawiratech — Jasa Cleaning & Perawatan PC / Laptop Profesional',
  description:
    'Layanan pembersihan mendalam (deep cleaning), ganti thermal paste, dan optimasi performa PC & laptop oleh teknisi terpercaya Cakrawiratech.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 antialiased transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}