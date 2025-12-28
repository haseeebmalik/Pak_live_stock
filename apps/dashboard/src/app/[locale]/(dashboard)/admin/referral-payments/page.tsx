import { api } from "@/lib/trpc/server"

import { ReferralPaymentsTable } from "../_components/ReferralPaymentsTable/ReferralPaymentsTable"

export default async function ReferralPaymentsPage() {
  const initialPaginatedReferralPaymentsData =
    await api.admin.referralPayments.list({
      page: 1,
      limit: 10,
    })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Referral Payments Management</h1>
        <p className="text-muted-foreground">
          View and process referral payment withdrawals from users
        </p>
      </div>

      <ReferralPaymentsTable
        initialPaginatedReferralPaymentsData={
          initialPaginatedReferralPaymentsData
        }
      />
    </div>
  )
}
