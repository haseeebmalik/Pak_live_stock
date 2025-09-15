import type { Metadata } from "next"

import { PaymentSuccessDialog } from "@/app/[locale]/(dashboard)/_components/PaymentSuccessDialog/PaymentSuccessDialog"

import { RoleBasedRedirect } from "./_components/RoleBasedRedirect"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard",
}

// type DashboardPageProps = {
//   params: {
//     locale: string
//   }
//   searchParams?: {
//     billing: string
//   }
// }

export default function DashboardPage({
  searchParams,
}: {
  searchParams?: { billing?: string }
}) {
  return (
    <div className="container mx-auto space-y-8 p-4">
      <RoleBasedRedirect />
      <section>
        <PaymentSuccessDialog billing={searchParams?.billing} />
      </section>
    </div>
  )
}
