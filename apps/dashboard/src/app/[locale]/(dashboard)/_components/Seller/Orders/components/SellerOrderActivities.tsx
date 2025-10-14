"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { Package } from "lucide-react"
import { useRouter } from "next/navigation"

// import type { $Enums } from "@package/db"

import type { SellerOrderStatus } from "@/lib/sellerStatusAndDateUtils/sellerOrderStatus"

import { useLocale } from "@/hooks/useLocale"
import { mockSellerOrders } from "@/lib/mock/sellerData"
import {
  formatDateTimeConsistent,
  formatRelativeTimeSeller,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"
import {
  // getSellerOrderActivityPillColor,
  getSellerOrderActivitySolidBg,
  getSellerOrderBadgeClass,
  getSellerOrderStatusText,
} from "@/lib/sellerStatusAndDateUtils/sellerOrderStatus"

type SellerOrderActivityItem = {
  id: string
  orderId: string
  status: SellerOrderStatus
  lastUpdate: string
  createdAt: string
}

// Allowed order activity types (from env) — reuse buyer pattern
const ALLOWED_SELLER_ORDER_ACTIVITY_TYPES: string[] = (() => {
  try {
    const raw = process.env.NEXT_PUBLIC_ALLOWED_ORDER_ACTIVITY_TYPES
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})()

// Build recent activities from centralized mock seller orders
const recentSellerActivities: SellerOrderActivityItem[] = (() => {
  const orders = mockSellerOrders.filter((o) => !o.isRecurringOrder)
  return orders
    .map((o) => {
      // Derive last activity similar to buyer logic using status and timestamps
      const status = o.status as unknown as SellerOrderStatus
      // Prefer updatedAt if present; otherwise createdAt
      const createdAt = o.updatedAt || o.createdAt
      const lastUpdate = String(o.status).replace(/_/g, " ")
      return {
        id: `REC-${o.id}`,
        orderId: o.id,
        status,
        lastUpdate,
        createdAt,
      }
    })
    .filter(
      (item) =>
        ALLOWED_SELLER_ORDER_ACTIVITY_TYPES.length === 0 ||
        ALLOWED_SELLER_ORDER_ACTIVITY_TYPES.includes(
          item.status as unknown as string
        )
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
})()

export function SellerOrderActivities() {
  const router = useRouter()
  const { locale } = useLocale()
  const [visibleOrderActivityCount, setVisibleOrderActivityCount] = useState(5)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Activities</CardTitle>
        <p className="text-sm text-muted-foreground">
          These activities include only independent orders and exclude
          contract-generated orders to avoid duplicates. To view scheduled
          orders for a contract, go to My Contracts.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentSellerActivities
            .slice(0, visibleOrderActivityCount)
            .map((track, index) => (
              <div key={track.id}>
                <button
                  className="flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-gray-50/50"
                  type="button"
                  onClick={() =>
                    router.push(`/${locale}/seller/orders/${track.orderId}`)
                  }
                >
                  <div
                    className={`rounded-full p-2 ${getSellerOrderActivitySolidBg(track.status)}`}
                  >
                    <Package className="size-4 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{track.orderId}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {track.lastUpdate}
                        </p>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {formatDateTimeConsistent(track.createdAt)}
                        </span>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        <span className="block">
                          {formatRelativeTimeSeller(track.createdAt)}
                        </span>
                        <Badge
                          className={`mt-1 text-xs ${getSellerOrderBadgeClass(track.status)}`}
                        >
                          {getSellerOrderStatusText(track.status)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </button>
                {index < recentSellerActivities.length - 1 && (
                  <Separator className="my-2" />
                )}
              </div>
            ))}
        </div>
        {visibleOrderActivityCount < recentSellerActivities.length && (
          <div className="mt-4 border-t pt-4">
            <Button
              className="w-full"
              variant="outline"
              onClick={() =>
                setVisibleOrderActivityCount((prev) =>
                  Math.min(prev + 5, recentSellerActivities.length)
                )
              }
            >
              Load more
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
