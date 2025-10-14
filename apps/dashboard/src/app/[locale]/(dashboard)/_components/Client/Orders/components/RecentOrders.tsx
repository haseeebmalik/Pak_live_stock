"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { isOrderTrulyExpired } from "@/lib/buyerStatusAndDateUtils/orderUtils"
import {
  getRecentOrders,
  type OrderListItem as OrderListItemType,
} from "@/lib/mock/orders"

import { OrderListItem } from "./OrderListItem"

function hasKey(obj: unknown, key: string): obj is Record<string, unknown> {
  return typeof obj === "object" && obj !== null && key in obj
}

export function RecentOrders() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewAllOrders = () => {
    router.push(`/${locale}/client/orders/all`)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Recent Orders</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {getRecentOrders()
            .filter((o) => !o.isRecurringOrder)
            .filter((o) => !isOrderTrulyExpired(o.status, o.expiresAtIso))
            .map((order: OrderListItemType) => (
              <OrderListItem
                key={order.id}
                deliveryDate={order.deliveryDate}
                deliveryTimeSlot={order.deliveryTimeSlot}
                driverName={order.driverName}
                driverPhone={order.driverPhone}
                expiresAt={order.expiresAt}
                hasOwnVehicle={order.hasOwnVehicle}
                id={order.id}
                isRecurringOrder={order.isRecurringOrder}
                productType={order.productType}
                quantity={order.quantity}
                status={order.status}
                totalAmount={order.totalAmount}
                vehicleNumber={order.vehicleNumber}
                autoConfirmAtIso={(() => {
                  const v = (order as { autoConfirmAt?: string | Date })
                    .autoConfirmAt
                  if (!v) return undefined
                  return typeof v === "string" ? v : v.toISOString()
                })()}
                expiresAtIso={
                  hasKey(order, "expiresAtIso") &&
                  typeof order.expiresAtIso === "string"
                    ? order.expiresAtIso
                    : undefined
                }
              />
            ))}
        </div>
        <div className="mt-4 border-t pt-4">
          <Button
            className="w-full"
            variant="outline"
            onClick={handleViewAllOrders}
          >
            View All Orders
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
