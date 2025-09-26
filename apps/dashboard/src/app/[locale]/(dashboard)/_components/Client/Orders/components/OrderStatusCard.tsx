"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import type { $Enums } from "@package/db"

type OrderStatus = $Enums.OrderStatus

function getStatusBadge(status: OrderStatus) {
  const styles: Record<string, string> = {
    PENDING: "bg-gray-100 text-gray-800",
    SCHEDULED: "bg-purple-100 text-purple-800",
    EXPIRED: "bg-orange-100 text-orange-800",
    CONFIRMED: "bg-green-100 text-green-800",
    DISPATCHED: "bg-indigo-100 text-indigo-800",
    ARRIVED: "bg-purple-100 text-purple-800",
    DELIVERED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    REVIEWED: "bg-green-100 text-green-800",
  }
  return styles[status] || styles.PENDING
}

function renderBidsStatus(status: OrderStatus, bidsCount?: number) {
  if (
    (status === "ORDER_PENDING" || status === "ORDER_SCHEDULED") &&
    typeof bidsCount === "number" &&
    bidsCount > 0
  ) {
    return (
      <div className="text-center">
        <p className="text-2xl font-bold text-orange-600">{bidsCount}</p>
        <p className="text-sm text-muted-foreground">
          Bid{bidsCount > 1 ? "s" : ""} Awaiting Response
        </p>
      </div>
    )
  }

  if (status === "ORDER_PENDING" && (!bidsCount || bidsCount === 0)) {
    return (
      <div className="text-center">
        <p className="text-2xl font-bold text-gray-600">0</p>
        <p className="text-sm text-muted-foreground">Waiting for Bids</p>
      </div>
    )
  }

  return null
}

export function OrderStatusCard({
  status,
  bidsCount,
}: {
  status: OrderStatus
  bidsCount?: number
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <Badge className={`${getStatusBadge(status)} px-4 py-2 text-base`}>
            {status.replace("_", " ")}
          </Badge>
        </div>

        {renderBidsStatus(status, bidsCount)}

        {status === "ORDER_SCHEDULED" && (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Order scheduled for delivery
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
