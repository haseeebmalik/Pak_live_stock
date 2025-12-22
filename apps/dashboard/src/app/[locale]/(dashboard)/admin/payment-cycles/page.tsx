import { api } from "@/lib/trpc/server"

import { PaymentCyclesTable } from "../_components/PaymentCyclesTable/PaymentCyclesTable"

export default async function PaymentCyclesPage() {
  const initialPaginatedPaymentCyclesData = await api.admin.paymentCycles.list({
    page: 1,
    limit: 10,
  })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Payment Cycles Management</h1>
        <p className="text-muted-foreground">
          View and monitor pending payment cycles with overdue tracking and late
          fees
        </p>
      </div>

      <PaymentCyclesTable
        initialPaginatedPaymentCyclesData={initialPaginatedPaymentCyclesData}
      />
    </div>
  )
}
