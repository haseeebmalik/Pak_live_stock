/* eslint-disable import/order */
import { api } from "@/lib/trpc/server"

import { ReferralEarningsTable } from "../_components/ReferralEarningsTable/ReferralEarningsTable"
import { PayReferralEarningsDialog } from "../_components/PayReferralEarningsDialog/PayReferralEarningsDialog"

export default async function ReferralEarningsPage() {
  const initialPaginatedReferralEarningsData =
    await api.admin.referralEarnings.list({
      page: 1,
      limit: 10,
    })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Referral Earnings Management</h1>
          <p className="text-muted-foreground">
            View and manage referral earnings from orders
          </p>
        </div>
        <PayReferralEarningsDialog />
      </div>

      <ReferralEarningsTable
        initialPaginatedReferralEarningsData={
          initialPaginatedReferralEarningsData
        }
      />
    </div>
  )
}
