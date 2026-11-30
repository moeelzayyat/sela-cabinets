import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'Admin Sign In | SELA Cabinets' },
}

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
