"use client"

import type React from "react"
import { useEffect, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Spinner } from "@package/ui/spinner"
// Removed old import - using centralized time formatting
import { Bell, Package, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

import type { OrderStatus } from "@package/db"

import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"
import {
  formatDateTime,
  formatRelativeTime,
  getOrderActivityPillColor,
  getOrderBadgeClass,
  getOrderStatusText,
} from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

interface ActivityItem {
  id: string
  orderId: string
  status: OrderStatus
  lastUpdate: string
  createdAt: string
  type?: string
  performedById?: string
}

// Narrow type for activities returned by API that we rely on here
type ApiActivityMinimal = {
  id: string
  orderId: string
  activityType: string
  description: string
  createdAt: string
  performedById?: string
}

export function OrderActivities() {
  const router = useRouter()
  const { locale } = useLocale()
  const { user } = useAuth()
  const [currentPage, setCurrentPage] = useState(1)
  const [allActivities, setAllActivities] = useState<ActivityItem[]>([])
  const [hasMoreActivities, setHasMoreActivities] = useState(true)

  // Fetch activities from the new activities API with pagination and refresh on focus
  const {
    data: activitiesData,
    isLoading,
    isFetching,
    refetch,
  } = api.buyer.getActivities.useQuery(
    {
      page: currentPage,
      limit: 6, // Load 6 activities per page
    },
    {
      refetchOnWindowFocus: true,
      refetchOnMount: true,
      staleTime: 0, // Always consider data stale to ensure fresh data
    }
  )

  // Update activities when new data arrives
  useEffect(() => {
    if (activitiesData?.activities) {
      if (currentPage === 1) {
        // First page - replace all activities
        setAllActivities(
          (activitiesData.activities as unknown as ApiActivityMinimal[]).map(
            (activity) => ({
              id: activity.id,
              orderId: activity.orderId,
              status: activity.activityType as OrderStatus,
              lastUpdate: activity.description,
              createdAt: activity.createdAt,
              type: activity.activityType,
              performedById: activity.performedById,
            })
          )
        )
      } else {
        // Subsequent pages - append to existing activities
        setAllActivities((prev) => [
          ...prev,
          ...(activitiesData.activities as unknown as ApiActivityMinimal[]).map(
            (activity) => ({
              id: activity.id,
              orderId: activity.orderId,
              status: activity.activityType as OrderStatus,
              lastUpdate: activity.description,
              createdAt: activity.createdAt,
              type: activity.activityType,
              performedById: activity.performedById,
            })
          ),
        ])
      }

      // Update hasMoreActivities based on whether we got a full page
      setHasMoreActivities(activitiesData.activities.length === 6)
    }
  }, [activitiesData, currentPage])

  const handleLoadMore = () => {
    setCurrentPage((prev) => prev + 1)
  }

  const handleRefresh = () => {
    setCurrentPage(1)
    setAllActivities([])
    setHasMoreActivities(true)
    void refetch()
  }

  let activitiesContent: React.ReactNode
  if (isLoading && currentPage === 1) {
    activitiesContent = (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-8" />
      </div>
    )
  } else if (allActivities.length === 0) {
    activitiesContent = (
      <div className="flex items-center justify-center py-8">
        <div className="text-sm text-muted-foreground">
          No recent activities found
        </div>
      </div>
    )
  } else {
    activitiesContent = (
      <>
        {allActivities.map((track) => (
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
                    {(() => {
                      const t = String(track.type || "")
                      if (
                        t.includes("BID_SUBMITTED") ||
                        t.includes("BID_SENT")
                      ) {
                        // Show bid count UI with green background (consistent with ContractActivityCard)
                        // Note: OrderActivities doesn't have metadata.bidsCount, so default to 1
                        return (
                          <span className="mt-1 inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                            <Bell className="size-3" />1 Bid
                          </span>
                        )
                      }
                      // BID_ACCEPTED: notify only the opposite party (actor != current user)
                      if (t.includes("BID_ACCEPTED")) {
                        const actorId = track.performedById
                        const currentUserId = user?.id
                        const actorIsCurrentUser = Boolean(
                          actorId && currentUserId && actorId === currentUserId
                        )
                        if (!actorIsCurrentUser) {
                          return (
                            <Badge
                              className={`mt-1 bg-green-100 text-xs text-green-800`}
                            >
                              Bid Accepted
                            </Badge>
                          )
                        }
                        // Actor is the current user → show normal status badge only
                        return (
                          <Badge
                            className={`mt-1 text-xs ${getOrderBadgeClass(track.status)}`}
                          >
                            {getOrderStatusText(track.status)}
                          </Badge>
                        )
                      }
                      // Seller-notified only events should not render special buyer-side tags
                      if (t.includes("BID_COUNTERED")) {
                        return (
                          <Badge
                            className={`mt-1 text-xs ${getOrderBadgeClass(track.status)}`}
                          >
                            {getOrderStatusText(track.status)}
                          </Badge>
                        )
                      }
                      return (
                        <Badge
                          className={`mt-1 text-xs ${getOrderBadgeClass(track.status)}`}
                        >
                          {getOrderStatusText(track.status)}
                        </Badge>
                      )
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </button>
        ))}
      </>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Order Activities</span>
          <Button
            className="size-8 p-0"
            disabled={isLoading || isFetching}
            size="sm"
            variant="ghost"
            onClick={handleRefresh}
          >
            <RefreshCw
              className={`size-4 ${isLoading || isFetching ? "animate-spin" : ""}`}
            />
          </Button>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          These activities include only independent orders and exclude
          contract-generated orders to avoid duplicates. To view scheduled
          orders activities for a contract, go to My Contracts.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">{activitiesContent}</div>
        {hasMoreActivities && allActivities.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <Button
              className="w-full"
              disabled={isFetching}
              variant="outline"
              onClick={handleLoadMore}
            >
              {isFetching ? (
                <div className="flex items-center gap-2">
                  <Spinner className="size-4" />
                  <span>Loading...</span>
                </div>
              ) : (
                "Load more"
              )}
            </Button>
          </div>
        )}
        {/* <Separator className="my-4" />
        <p className="text-xs text-muted-foreground">
          Driver shares live location via WhatsApp. Only recent deliveries and
          active shipments shown.
        </p> */}
      </CardContent>
    </Card>
  )
}
