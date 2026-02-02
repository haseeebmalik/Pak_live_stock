/* eslint-disable import/order, sort-imports, react/jsx-sort-props */
"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import type { TFunction } from "i18next"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { Spinner } from "@package/ui/spinner"
import { CheckCircle2, Package, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { formatDateTimeConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import {
  getSellerOfferBadgeClass,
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

// Helper function to get activity badge color and translation key
// Uses same orderActivities keys as buyer so Urdu locale shows Urdu spelling (not full translation)
function getActivityBadgeInfo(activityType: string): {
  badgeClass: string
  labelKey: string
  iconBg: string
} {
  const type = String(activityType).toUpperCase()

  if (type.includes("OFFER_ACCEPTED")) {
    const badgeClass = getSellerOfferBadgeClass(
      SellerOfferStatus.OFFER_ACCEPTED
    )
    return {
      badgeClass: `${badgeClass} text-xs`,
      labelKey: "orderActivities.offerAccepted",
      iconBg: "bg-green-500",
    }
  }

  if (type.includes("OFFER_COUNTERED")) {
    const badgeClass = getSellerOfferBadgeClass(
      SellerOfferStatus.OFFER_COUNTERED
    )
    return {
      badgeClass: `${badgeClass} text-xs`,
      labelKey: "orderActivities.offerCountered",
      iconBg: "bg-emerald-500",
    }
  }

  if (type.includes("ORDER_ARRIVED")) {
    const badgeClass = getSellerOrderBadgeClass(SellerOrderStatus.ORDER_ARRIVED)
    return {
      badgeClass: `${badgeClass} text-xs`,
      labelKey: "orderActivities.orderReached",
      iconBg: "bg-purple-500",
    }
  }

  if (type.includes("BUYER_ON_WAY")) {
    const badgeClass = getSellerOrderBadgeClass(SellerOrderStatus.BUYER_ON_WAY)
    return {
      badgeClass: `${badgeClass} text-xs`,
      labelKey: "orderActivities.buyerOnWay",
      iconBg: "bg-indigo-500",
    }
  }

  if (type.includes("BUYER_ARRIVED")) {
    const badgeClass = getSellerOrderBadgeClass(SellerOrderStatus.BUYER_ARRIVED)
    return {
      badgeClass: `${badgeClass} text-xs`,
      labelKey: "orderActivities.buyerArrived",
      iconBg: "bg-purple-500",
    }
  }

  if (type.includes("ORDER_DELIVERED")) {
    const badgeClass = getSellerOrderBadgeClass(
      SellerOrderStatus.ORDER_DELIVERED
    )
    return {
      badgeClass: `${badgeClass} text-xs`,
      labelKey: "orderActivities.orderDelivered",
      iconBg: "bg-green-500",
    }
  }

  return {
    badgeClass: "bg-gray-100 text-xs text-gray-800",
    labelKey: "orderActivities.activity",
    iconBg: "bg-gray-500",
  }
}

// Helper function to get activity icon background color
function getActivityIconBg(activityType: string): string {
  const info = getActivityBadgeInfo(activityType)
  return info.iconBg
}

/** Returns localized relative time (e.g. "2 days ago" / "2 دن پہلے") - same as buyer */
function getTranslatedRelativeTime(
  dateInput: string | undefined,
  t: TFunction
): string {
  if (!dateInput) return "N/A"
  try {
    const date = new Date(dateInput)
    if (isNaN(date.getTime())) return "Invalid Date"
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    if (diffMs <= 0) return t("orderActivities.relativeTime.justNow")
    const seconds = Math.floor(diffMs / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    const months = Math.floor(days / 30)
    const years = Math.floor(days / 365)
    if (seconds < 60) return t("orderActivities.relativeTime.justNow")
    if (minutes < 60)
      return t("orderActivities.relativeTime.minuteAgo", { count: minutes })
    if (hours < 24)
      return t("orderActivities.relativeTime.hourAgo", { count: hours })
    if (days < 30)
      return t("orderActivities.relativeTime.dayAgo", { count: days })
    if (years >= 1)
      return t("orderActivities.relativeTime.yearAgo", { count: years })
    return t("orderActivities.relativeTime.monthAgo", { count: months })
  } catch {
    return "Invalid Date"
  }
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

/** Map transformed or raw API description to translation key; returns key or null */
function getDescriptionTranslationKey(transformed: string): string | null {
  const s = transformed.trim()
  if (!s) return null
  // Seller-facing (you/driver) descriptions
  if (/^You have delivered the order\.?$/i.test(s))
    return "orderActivities.descriptionYouDeliveredOrder"
  if (/^You have arrived at buyer location\.?$/i.test(s))
    return "orderActivities.descriptionYouArrivedAtBuyerLocation"
  if (/^You \(\S+\) have arrived at buyer location\.?$/i.test(s))
    return "orderActivities.descriptionYouArrivedAtBuyerLocation"
  if (/^You have started dispatch of the order\.?$/i.test(s))
    return "orderActivities.descriptionYouStartedDispatch"
  if (/^Your driver has arrived at buyer location\.?$/i.test(s))
    return "orderActivities.descriptionYourDriverArrived"
  if (/^Your driver \(\S+\) has arrived at buyer location\.?$/i.test(s))
    return "orderActivities.descriptionYourDriverArrived"
  if (/^Your driver has delivered the order\.?$/i.test(s))
    return "orderActivities.descriptionYourDriverDelivered"
  if (/^Your driver \(\S+\) has delivered the order\.?$/i.test(s))
    return "orderActivities.descriptionYourDriverDelivered"
  // Buyer-facing descriptions (seller also sees these in activities)
  if (/^Buyer reached at the farm\.?$/i.test(s))
    return "orderActivities.descriptionBuyerReachedAtFarm"
  if (/^Buyer started the ride to pick up the order\.?$/i.test(s))
    return "orderActivities.descriptionBuyerStartedRide"
  if (/^Offer Accepted\.?$/i.test(s))
    return "orderActivities.descriptionOfferAccepted"
  return null
}

export function SellerOrderActivities() {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("dashboard")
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
          {t("orderActivities.noActivities")}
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
                          {t(badgeInfo.labelKey)}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {(() => {
                          const transformed = transformSellerDescription(
                            activity.description
                          )
                          const key = getDescriptionTranslationKey(transformed)
                          return key ? t(key) : transformed
                        })()}
                      </p>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {formatDateTimeConsistent(activity.createdAt)}
                      </span>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <span className="block">
                        {getTranslatedRelativeTime(activity.createdAt, t)}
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
          <span>{t("orderActivities.title")}</span>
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
          {t("orderActivities.description")}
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
                  <span>{t("loading")}</span>
                </div>
              ) : (
                t("orderActivities.loadMore")
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
