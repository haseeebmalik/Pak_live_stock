"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, Package, TrendingUp } from "lucide-react"

import type { SellerPendingOrder } from "@/lib/mock/sellerData"

interface SellerPendingOrdersProps {
  orders: SellerPendingOrder[]
}

export function SellerPendingOrders({
  orders,
}: SellerPendingOrdersProps): JSX.Element {
  const [filter, setFilter] = useState<"ALL" | "CHICKEN" | "EGG" | "MILK">(
    "ALL"
  )
  const [sortBy, setSortBy] = useState<"delivery" | "earnings">("delivery")

  // Filter and sort orders
  const filteredOrders = orders
    .filter((order) => filter === "ALL" || order.productType === filter)
    .sort((a, b) => {
      if (sortBy === "delivery") {
        return (
          new Date(a.deliveryDate).getTime() -
          new Date(b.deliveryDate).getTime()
        )
      }
      // Sort by earnings (remove PKR and commas, then parse)
      const aEarnings = parseInt(a.potentialEarnings.replace(/[^0-9]/g, ""))
      const bEarnings = parseInt(b.potentialEarnings.replace(/[^0-9]/g, ""))
      return bEarnings - aEarnings
    })

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <CardTitle className="text-xl font-bold">Pending Orders</CardTitle>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-2">
              {["ALL", "CHICKEN", "EGG", "MILK"].map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={filter === f ? "default" : "outline"}
                  onClick={() => setFilter(f as typeof filter)}
                >
                  {(() => {
                    if (f === "ALL") return "All"
                    if (f === "CHICKEN") return "🐔 Chicken"
                    if (f === "EGG") return "🥚 Egg"
                    return "🥛 Milk"
                  })()}
                </Button>
              ))}
            </div>

            <div className="h-6 w-px bg-gray-300" />

            <div className="flex gap-2">
              <Button
                size="sm"
                variant={sortBy === "delivery" ? "default" : "outline"}
                onClick={() => setSortBy("delivery")}
              >
                <Calendar className="mr-1 size-4" />
                Date
              </Button>
              <Button
                size="sm"
                variant={sortBy === "earnings" ? "default" : "outline"}
                onClick={() => setSortBy("earnings")}
              >
                <TrendingUp className="mr-1 size-4" />
                Earnings
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <Package className="mx-auto mb-3 size-12 text-gray-400" />
            <p className="text-lg font-medium">No pending orders</p>
            <p className="text-sm">Check back later for new opportunities!</p>
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            <p>Pending orders will be displayed here</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
