import type { ReactNode } from "react"

import { DashboardLayout } from "@/components/Layouts"

interface DashboardSubLayoutProps {
  children: ReactNode
}

export default function DashboardSubLayout({
  children,
}: DashboardSubLayoutProps) {
  // Locale is handled by parent [locale]/layout.tsx
  return <DashboardLayout hideSideMenu={true}>{children}</DashboardLayout>
}
