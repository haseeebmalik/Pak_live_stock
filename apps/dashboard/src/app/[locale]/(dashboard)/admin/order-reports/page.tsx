import { AccessDenied, Authorization } from "@/components/Misc"
import { api } from "@/lib/trpc/server"

import { OrderReportsContent } from "../_components/OrderReportsContent/OrderReportsContent"

export default async function OrderReportsPage() {
  const initialPaginatedOrderReports = await api.admin.orderReports.list({
    page: 1,
    limit: 10,
  })

  return (
    <Authorization
      allowedRoles={["ADMIN"]}
      forbiddenFallback={<AccessDenied />}
    >
      <OrderReportsContent
        initialPaginatedOrderReports={initialPaginatedOrderReports}
      />
    </Authorization>
  )
}
