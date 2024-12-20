import { Typography } from "@package/ui/typography"

import type { Metadata } from "next"

import { PaymentSuccessDialog } from "@/app/(dashboard)/_components/PaymentSuccessDialog/PaymentSuccessDialog"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard",
}

type DashboardPageProps = {
  searchParams?: {
    billing: string
  }
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <section>
      <Typography variant="h1">Dashboard</Typography>
      <PaymentSuccessDialog billing={searchParams?.billing} />
    </section>
  )
}
