"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Activity, Calendar, ExternalLink, Package, User } from "lucide-react"

import type { $Enums } from "@prisma/client"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

interface FarmRecentOrdersCardProps {
  orders: Array<{
    id: string
    status: $Enums.OrderStatus
    totalAmount: number | null
    deliveryDate: string
    buyer: {
      name: string | null
    }
  }>
  onViewAll?: () => void
  className?: string
}

export function FarmRecentOrdersCard({
  orders,
  onViewAll,
  className = "",
}: FarmRecentOrdersCardProps) {
  const getOrderStatusColor = (status: $Enums.OrderStatus) => {
    switch (status) {
      case "ORDER_DELIVERED":
        return "bg-green-100 text-green-800 border-green-200"
      case "ORDER_CONFIRMED":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "ORDER_DISPATCHED":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "ORDER_ARRIVED":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "ORDER_PENDING":
        return "bg-gray-100 text-gray-800 border-gray-200"
      case "ORDER_CANCELLED":
        return "bg-red-100 text-red-800 border-red-200"
      case "ORDER_EXPIRED":
        return "bg-orange-100 text-orange-800 border-orange-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getOrderStatusIcon = (status: $Enums.OrderStatus) => {
    switch (status) {
      case "ORDER_DELIVERED":
        return "✅"
      case "ORDER_CONFIRMED":
        return "📋"
      case "ORDER_DISPATCHED":
        return "🚚"
      case "ORDER_ARRIVED":
        return "📍"
      case "ORDER_PENDING":
        return "⏳"
      case "ORDER_CANCELLED":
        return "❌"
      case "ORDER_EXPIRED":
        return "⏰"
      default:
        return "📦"
    }
  }

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "Amount not set"
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getStatusDisplay = (status: $Enums.OrderStatus) => {
    switch (status) {
      case "ORDER_ARRIVED":
        return "Reached"
      default:
        return status.replace("ORDER_", "").replace("_", " ")
    }
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    )

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 48) return "Yesterday"
    return formatDateConsistent(dateString)
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="size-5" />
          Recent Orders
          {orders.length > 0 && (
            <Badge className="ml-2" variant="outline">
              {orders.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                    <Package className="size-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <p className="truncate font-medium">
                        Order #{order.id.slice(-6)}
                      </p>
                      <span className="text-lg">
                        {getOrderStatusIcon(order.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <User className="size-3" />
                        <span className="truncate">
                          {order.buyer.name || "Unknown Buyer"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="size-3" />
                        <span>{getTimeAgo(order.deliveryDate)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <Badge className={getOrderStatusColor(order.status)}>
                    {getStatusDisplay(order.status)}
                  </Badge>
                  <p className="mt-1 text-sm text-gray-500">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>
            ))}

            {onViewAll && (
              <div className="border-t pt-4">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={onViewAll}
                >
                  <ExternalLink className="mr-2 size-4" />
                  View All Orders
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            <Package className="mx-auto mb-4 size-12 text-gray-300" />
            <p className="mb-2 text-lg font-medium">No recent orders</p>
            <p className="text-sm">
              Orders will appear here once customers start placing them
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
