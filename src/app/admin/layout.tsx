import type { Metadata } from 'next'

import { AdminShell } from './admin-shell'

// Admin pages are private: give them their own title instead of inheriting
// the home page title, description, canonical and social cards.
export const metadata: Metadata = {
  title: { absolute: 'Admin | SELA Cabinets' },
  description: 'SELA Cabinets staff area.',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AdminShell>{children}</AdminShell>
}
