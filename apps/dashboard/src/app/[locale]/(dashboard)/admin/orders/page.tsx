import { api } from "@/lib/trpc/server"

import { CreateFakeOrderDialog } from "../_components/CreateFakeOrderDialog/CreateFakeOrderDialog"
import { OrdersTable } from "../_components/OrdersTable/OrdersTable"

export default async function OrdersPage() {
  const initialPaginatedOrdersData = await api.admin.orders.list({
    page: 1,
    limit: 10,
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orders Management</h1>
          <p className="text-muted-foreground">
            Manage and monitor all orders in the system
          </p>
        </div>
        <CreateFakeOrderDialog />
      </div>

      <OrdersTable initialPaginatedOrdersData={initialPaginatedOrdersData} />
    </div>
  )
}
