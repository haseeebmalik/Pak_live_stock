"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import {
  getActiveSellerOrders,
  type SellerOrderListItem as SellerOrder,
} from "@/lib/sellerStatusAndDateUtils"

import { SellerOrderListItem } from "./SellerOrderListItem"

export function SellerOrders() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewAllOrders = () => {
    router.push(`/${locale}/seller/orders/all`)
  }

  const orders = getActiveSellerOrders()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Recent Orders</span>
        </CardTitle>
        {/* <p className="text-sm text-muted-foreground">
          Track your confirmed orders, pending bids, and manage deliveries
        </p> */}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order: SellerOrder) => (
            <SellerOrderListItem
              key={order.id}
              bidExpiresAt={order.bidExpiresAt}
              bidsCount={order.bidsCount}
              buyerLocation={order.buyerLocation}
              buyerName={order.buyerName}
              deliveryDate={order.deliveryDate}
              deliveryTimeSlot={order.deliveryTimeSlot}
              expiresAt={order.expiresAt}
              hasOwnVehicle={order.hasOwnVehicle}
              id={order.id}
              myBidStatus={order.myBidStatus}
              productType={order.productType}
              quantity={`${order.quantity.value} ${order.quantity.unit}`}
              status={order.status}
              totalAmount={order.totalAmount?.toString() || "0"}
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
