"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
// Removed old import - using centralized time formatting
import { Package } from "lucide-react"
import { useRouter } from "next/navigation"

import type { OrderStatus } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import {
  formatDateTime,
  formatRelativeTime,
  getOrderActivityPillColor,
  getOrderBadgeClass,
  getOrderStatusText,
} from "@/lib/buyerStatusAndDateUtils"
import { getActivitiesForOrder, getRecentOrders } from "@/lib/mock/orders"

interface ActivityItem {
  id: string
  orderId: string
  status: OrderStatus
  lastUpdate: string
  createdAt: string
}

// Allowed order activity types (from env)
const ALLOWED_ORDER_ACTIVITY_TYPES: string[] = (() => {
  try {
    const raw = process.env.NEXT_PUBLIC_ALLOWED_ORDER_ACTIVITY_TYPES
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})()

// Build recent activities from centralized mock data in orders.ts
const recentActivities: ActivityItem[] = (() => {
  const orders = getRecentOrders().filter((o) => !o.isRecurringOrder)
  return (
    orders
      .map((o) => {
        const activities = getActivitiesForOrder(o.id)
        const lastAllowed = [...activities]
          .reverse()
          .find(
            (a) =>
              ALLOWED_ORDER_ACTIVITY_TYPES.length === 0 ||
              ALLOWED_ORDER_ACTIVITY_TYPES.includes(a.activityType)
          )
        return {
          id: `REC-${o.id}`,
          orderId: o.id,
          status: lastAllowed
            ? (lastAllowed.activityType as unknown as OrderStatus)
            : (o.status as OrderStatus),
          lastUpdate: lastAllowed
            ? lastAllowed.description
            : o.status.replace(/_/g, " "),
          createdAt: lastAllowed ? lastAllowed.createdAt : o.createdAt,
        }
      })
      // Only include orders that have an allowed recent activity, unless list is empty (show all)
      .filter(
        (item) =>
          ALLOWED_ORDER_ACTIVITY_TYPES.length === 0 ||
          ALLOWED_ORDER_ACTIVITY_TYPES.includes(
            item.status as unknown as string
          )
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  )
})()

export function OrderActivities() {
  const router = useRouter()
  const { locale } = useLocale()
  const [visibleOrderActivityCount, setVisibleOrderActivityCount] = useState(5)

  // Using centralized TimeDisplay component for consistent formatting

  // Using centralized status utilities - no need for custom color logic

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
          {recentActivities.slice(0, visibleOrderActivityCount).map((track) => (
            <button
              key={track.id}
              className="w-full rounded-lg border p-3 text-left transition-colors hover:bg-gray-50/50"
              type="button"
              onClick={() =>
                router.push(`/${locale}/client/orders/${track.orderId}`)
              }
            >
              <div className="flex items-start gap-3">
                <div
                  className={`rounded-full p-2 ${getOrderActivityPillColor(track.status)}`}
                >
                  <Package className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{track.orderId}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {track.lastUpdate}
                      </p>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {formatDateTime(track.createdAt)}
                      </span>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <span className="block">
                        {formatRelativeTime(track.createdAt)}
                      </span>
                      <Badge
                        className={`mt-1 text-xs ${getOrderBadgeClass(track.status)}`}
                      >
                        {getOrderStatusText(track.status)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
        {visibleOrderActivityCount < recentActivities.length && (
          <div className="mt-4 border-t pt-4">
            <Button
              className="w-full"
              variant="outline"
              onClick={() =>
                setVisibleOrderActivityCount((prev) =>
                  Math.min(prev + 5, recentActivities.length)
                )
              }
            >
              Load more
            </Button>
          </div>
        )}
        <Separator className="my-4" />
        <p className="text-xs text-muted-foreground">
          Driver shares live location via WhatsApp. Only recent deliveries and
          active shipments shown.
        </p>
      </CardContent>
    </Card>
  )
}
