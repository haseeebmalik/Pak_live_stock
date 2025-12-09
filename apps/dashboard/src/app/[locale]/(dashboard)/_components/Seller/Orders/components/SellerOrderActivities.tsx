"use client"

import type React from "react"
import { useEffect, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { Spinner } from "@package/ui/spinner"
import { CheckCircle2, Package, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import {
  formatDateTimeConsistent,
  formatRelativeTimeSeller,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"
import {
  getSellerOfferBadgeClass,
  getSellerOfferStatusText,
  SellerOfferStatus,
} from "@/lib/sellerStatusAndDateUtils/offerUtils"
import {
  getSellerOrderBadgeClass,
  SellerOrderStatus,
} from "@/lib/sellerStatusAndDateUtils/sellerOrderStatus"
import { api } from "@/lib/trpc/react"

// API activity type from backend
type ApiActivity = {
  id: string
  orderId: string
  activityType: string
  description: string
  createdAt: string
  performedById?: string
  metadata?: Record<string, unknown> | null
  orderProductType?: string | null
}

// Internal activity item type for component
type SellerOrderActivityItem = {
  id: string
  orderId: string
  activityType: string
  description: string
  createdAt: string
  performedById?: string
  metadata?: Record<string, unknown> | null
  orderProductType?: string | null
}

// Helper function to get activity badge color and text
// Uses global utils for all activity types to maintain consistency across the seller UI
function getActivityBadgeInfo(activityType: string): {
  badgeClass: string
  label: string
  iconBg: string
} {
  const type = String(activityType).toUpperCase()

  // Use global utils for OFFER_ACCEPTED (order offer status, not contract)
  if (type.includes("OFFER_ACCEPTED")) {
    const badgeClass = getSellerOfferBadgeClass(
      SellerOfferStatus.OFFER_ACCEPTED
    )
    const label = getSellerOfferStatusText(SellerOfferStatus.OFFER_ACCEPTED)
    return {
      badgeClass: `${badgeClass} text-xs`, // "bg-green-100 text-green-800" from global utils
      label: label, // "Confirmed" from global utils (for order context)
      iconBg: "bg-green-500",
    }
  }

  // Use global utils for OFFER_COUNTERED (order offer status, not contract)
  if (type.includes("OFFER_COUNTERED")) {
    const badgeClass = getSellerOfferBadgeClass(
      SellerOfferStatus.OFFER_COUNTERED
    )
    const label = getSellerOfferStatusText(SellerOfferStatus.OFFER_COUNTERED)
    return {
      badgeClass: `${badgeClass} text-xs`, // "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold" from global utils
      label: label, // "🔥 Buyer's Counter Offer" from global utils
      iconBg: "bg-emerald-500",
    }
  }

  // Use global utils for ORDER_ARRIVED to match recent orders UI badge colors
  if (type.includes("ORDER_ARRIVED")) {
    const badgeClass = getSellerOrderBadgeClass(SellerOrderStatus.ORDER_ARRIVED)
    return {
      badgeClass: `${badgeClass} text-xs`, // Same colors as recent orders: "bg-purple-100 text-purple-800"
      label: "Order Reached", // Descriptive label for activities
      iconBg: "bg-purple-500",
    }
  }

  // Buyer transport specific activity: BUYER_ON_WAY
  if (type.includes("BUYER_ON_WAY")) {
    const badgeClass = getSellerOrderBadgeClass(SellerOrderStatus.BUYER_ON_WAY)
    return {
      badgeClass: `${badgeClass} text-xs`,
      label: "Buyer On Way",
      iconBg: "bg-indigo-500",
    }
  }

  // Buyer transport specific activity: BUYER_ARRIVED
  if (type.includes("BUYER_ARRIVED")) {
    const badgeClass = getSellerOrderBadgeClass(SellerOrderStatus.BUYER_ARRIVED)
    return {
      badgeClass: `${badgeClass} text-xs`,
      label: "Buyer Arrived",
      iconBg: "bg-purple-500",
    }
  }

  // Use global utils for ORDER_DELIVERED to match recent orders UI badge colors
  if (type.includes("ORDER_DELIVERED")) {
    const badgeClass = getSellerOrderBadgeClass(
      SellerOrderStatus.ORDER_DELIVERED
    )
    return {
      badgeClass: `${badgeClass} text-xs`, // Same colors as recent orders: "bg-green-100 text-green-800"
      label: "Order Delivered", // Descriptive label for activities
      iconBg: "bg-green-500",
    }
  }

  // Default fallback
  return {
    badgeClass: "bg-gray-100 text-xs text-gray-800",
    label: "Activity",
    iconBg: "bg-gray-500",
  }
}

// Helper function to get activity icon background color
function getActivityIconBg(activityType: string): string {
  const info = getActivityBadgeInfo(activityType)
  return info.iconBg
}

// Helper function to transform seller-facing descriptions to use "you" instead of "seller" where appropriate
function transformSellerDescription(description: string): string {
  if (!description) return description

  // Replace "seller" with "you" in various contexts (from seller's perspective)
  return description
    .replace(
      /Order has been delivered to buyer\.?/gi,
      "You have delivered the order."
    )
    .replace(
      /Seller has arrived at buyer location/gi,
      "You have arrived at buyer location"
    )
    .replace(
      /Seller \(([^)]+)\) has arrived at buyer location/gi,
      "You ($1) have arrived at buyer location"
    )
    .replace(
      /Seller has started dispatch of the order/gi,
      "You have started dispatch of the order"
    )
    .replace(
      /Driver \(([^)]+)\) has arrived at buyer location/gi,
      "Your driver ($1) has arrived at buyer location"
    )
    .replace(
      /Driver has arrived at buyer location/gi,
      "Your driver has arrived at buyer location"
    )
    .replace(
      /Driver \(([^)]+)\) has delivered the order to buyer/gi,
      "Your driver ($1) has delivered the order"
    )
    .replace(
      /Driver has delivered the order to buyer/gi,
      "Your driver has delivered the order"
    )
}

export function SellerOrderActivities() {
  const router = useRouter()
  const { locale } = useLocale()
  const utils = api.useUtils()
  const [currentPage, setCurrentPage] = useState(1)
  const [allActivities, setAllActivities] = useState<SellerOrderActivityItem[]>(
    []
  )
  const [hasMoreActivities, setHasMoreActivities] = useState(true)

  // Fetch activities from the new activities API with pagination and refresh on focus
  const {
    data: activitiesData,
    isLoading,
    isFetching,
    refetch,
  } = api.seller.getActivities.useQuery(
    {
      page: currentPage,
      limit: 6, // Load 6 activities per page
    },
    {
      // Keep previous pages visible during background refresh to avoid UI jumps
      placeholderData: (prev) => prev,
      refetchOnWindowFocus: true,
      // Removed refetchOnMount: true - parent SellerDashboard already invalidates on mount
      refetchOnReconnect: true,
      // Reasonable freshness window to balance cost and freshness
      staleTime: 10 * 60 * 1000, // 10 minutes: keep activities fairly fresh
    }
  )

  // Update activities when new data arrives
  useEffect(() => {
    // Handle both cases: when data exists and when it's explicitly empty
    if (activitiesData !== undefined) {
      // Transform API activities to component format
      // tRPC automatically unwraps the response, so activitiesData should have activities directly
      const activitiesArray = activitiesData.activities

      const newActivities = (activitiesArray as unknown as ApiActivity[]).map(
        (activity) => ({
          id: activity.id,
          orderId: activity.orderId,
          activityType: activity.activityType,
          description: activity.description,
          createdAt: activity.createdAt,
          performedById: activity.performedById,
          metadata: activity.metadata,
          orderProductType: activity.orderProductType,
        })
      )

      if (currentPage === 1) {
        // First page - replace all activities
        setAllActivities(newActivities)
      } else {
        // Subsequent pages - append to existing activities, avoiding duplicates
        setAllActivities((prev) => {
          // Create a Set of existing activity IDs for quick lookup
          const existingIds = new Set(prev.map((a) => a.id))

          // Filter out any duplicates from new activities
          const uniqueNewActivities = newActivities.filter(
            (activity) => !existingIds.has(activity.id)
          )

          // Append only unique new activities
          return [...prev, ...uniqueNewActivities]
        })
      }

      // Always update hasMoreActivities from API response
      // This ensures it's correct even after refresh
      const hasNext = activitiesData.hasNextPage
      setHasMoreActivities(hasNext)
    }
  }, [activitiesData, currentPage])

  // Keep seller order detail caches fresh when activity data changes
  // Note: We don't invalidate getOrders here to avoid duplicate calls - it refreshes on its own schedule
  useEffect(() => {
    if (!activitiesData) return

    const orderIds = Array.from(
      new Set(
        activitiesData.activities
          .map((activity) => activity.orderId)
          .filter(Boolean) as string[]
      )
    )

    // Only invalidate order detail queries, not the orders list
    // The orders list will refresh naturally via refetchOnWindowFocus
    void (async () => {
      await Promise.all(
        orderIds.map((orderId) =>
          Promise.all([
            utils.seller.getOrderDetail.invalidate({ orderId }),
            utils.seller.getOrderDetailForNegotiation.invalidate({ orderId }),
          ])
        )
      )
    })()
  }, [activitiesData, utils])

  const handleLoadMore = () => {
    setCurrentPage((prev) => prev + 1)
  }

  const handleRefresh = () => {
    setCurrentPage(1)
    // Don't clear activities here - let the useEffect handle it when new data arrives
    // This prevents the UI from showing "No activities" while loading
    // Don't set hasMoreActivities here - let the useEffect update it from API response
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
        {allActivities.map((activity, index) => {
          const badgeInfo = getActivityBadgeInfo(activity.activityType)
          const iconBg = getActivityIconBg(activity.activityType)

          return (
            <div key={activity.id}>
              <button
                className="flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-gray-50/50"
                type="button"
                onClick={() => {
                  const activityType = String(
                    activity.activityType
                  ).toUpperCase()
                  // Navigate to negotiation page for OFFER_COUNTERED activities
                  if (activityType.includes("OFFER_COUNTERED")) {
                    router.push(
                      `/${locale}/seller/orders/${activity.orderId}/negotiate`
                    )
                  } else {
                    router.push(`/${locale}/seller/orders/${activity.orderId}`)
                  }
                }}
              >
                <div className={`rounded-full p-2 ${iconBg}`}>
                  {activity.activityType.includes("ORDER_DELIVERED") ? (
                    <CheckCircle2 className="size-4 text-white" />
                  ) : (
                    <Package className="size-4 text-white" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.orderId}</p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <Badge className={badgeInfo.badgeClass}>
                          {badgeInfo.label}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {transformSellerDescription(activity.description)}
                      </p>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {formatDateTimeConsistent(activity.createdAt)}
                      </span>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <span className="block">
                        {formatRelativeTimeSeller(activity.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
              {index < allActivities.length - 1 && (
                <Separator className="my-2" />
              )}
            </div>
          )
        })}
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
          {/* These activities include only independent orders and exclude
          contract-generated orders to avoid duplicates. To view scheduled
          orders for a contract, go to My Contracts. */}
          All activities related to your orders and offers statuses are shown
          here. Try hit above reload icon if you don&apos;t see the latest
          activities.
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
      </CardContent>
    </Card>
  )
}
