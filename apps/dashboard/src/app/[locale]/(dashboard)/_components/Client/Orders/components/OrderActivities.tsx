/* eslint-disable import/order, sort-imports, react/jsx-sort-props, no-nested-ternary, max-lines */
"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import type { TFunction } from "i18next"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Spinner } from "@package/ui/spinner"
// Removed old import - using centralized time formatting
import { Bell, Package, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

import type { OrderStatus } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import {
  formatDateTime,
  getOrderActivityPillColor,
  getOrderBadgeClass,
  getOrderStatusText,
} from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

/** Returns localized relative time (e.g. "19 hours ago" / "19 گھنٹے پہلے") */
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

interface ActivityItem {
  id: string
  orderId: string
  status: OrderStatus
  lastUpdate: string
  createdAt: string
  type?: string
  performedById?: string
  metadata?: Record<string, unknown> | null
  orderProductType?: string | null
}

// Narrow type for activities returned by API that we rely on here
type ApiActivityMinimal = {
  id: string
  orderId: string
  activityType: string
  description: string
  createdAt: string
  performedById?: string
  metadata?: Record<string, unknown> | null
  orderProductType?: string | null
}

// Helper function to get price unit based on product type
function getPriceUnit(productType: string | undefined): string {
  if (!productType) return ""
  switch (productType.toUpperCase()) {
    case "CHICKEN":
      return "kg"
    case "MILK":
      return "L"
    case "EGG":
      return "Dozen"
    default:
      return ""
  }
}

// Helper function to transform buyer-facing descriptions to use "you" instead of "buyer"
function transformBuyerDescription(description: string): string {
  if (!description) return description

  // Replace "buyer" with "you" in various contexts
  return description
    .replace(
      /Order has been delivered to buyer\.?/gi,
      "Order has been delivered to you."
    )
    .replace(/has arrived at buyer location/gi, "has arrived at your location")
    .replace(
      /has delivered the order to buyer/gi,
      "has delivered the order to you"
    )
    .replace(/arrived at buyer location/gi, "arrived at your location")
    .replace(/delivered to buyer/gi, "delivered to you")
}

// Helper function to format activity details as key-value pairs
function formatActivityDetails(
  activity: ActivityItem
): Array<{ key: string; value: string }> {
  const details: Array<{ key: string; value: string }> = []
  const activityType = String(activity.type || "")

  // For cancelled orders, don't show any details (reason is in detail page)
  if (activityType.includes("ORDER_CANCELLED")) {
    return details
  }

  // Add status value (without "Status:" label) for offer activities
  if (
    activityType.includes("OFFER_SUBMITTED") ||
    activityType.includes("OFFER_SENT")
  ) {
    details.push({ key: "", value: "Offer Received" })
  } else if (activityType.includes("OFFER_ACCEPTED")) {
    const description = activity.lastUpdate || "Offer Accepted"
    details.push({ key: "", value: transformBuyerDescription(description) })
  } else if (activity.lastUpdate) {
    details.push({
      key: "",
      value: transformBuyerDescription(activity.lastUpdate),
    })
  }

  // Add price information for offer activities (submitted or accepted)
  if (
    (activityType.includes("OFFER_SUBMITTED") ||
      activityType.includes("OFFER_SENT") ||
      activityType.includes("OFFER_ACCEPTED")) &&
    activity.metadata &&
    typeof activity.metadata === "object"
  ) {
    const pricePerUnit = activity.metadata.pricePerUnit
    // Use productType from metadata first, fallback to orderProductType for older activities
    const productType =
      (activity.metadata.productType as string | undefined) ||
      activity.orderProductType ||
      undefined
    const unit = getPriceUnit(productType)

    if (pricePerUnit && unit) {
      const priceValue =
        typeof pricePerUnit === "number"
          ? pricePerUnit.toFixed(2)
          : String(pricePerUnit)
      details.push({
        key: `Price/${unit}`,
        value: `PKR ${priceValue}`,
      })
    }
  }

  return details
}

export function OrderActivities() {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("dashboard")
  const utils = api.useUtils()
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
      // Keep previous pages visible during background refresh to avoid UI jumps
      placeholderData: (prev) => prev,
      refetchOnWindowFocus: true,
      // Removed refetchOnMount: true - parent BuyerDashboard already invalidates on mount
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

      const newActivities = (
        activitiesArray as unknown as ApiActivityMinimal[]
      ).map((activity) => ({
        id: activity.id,
        orderId: activity.orderId,
        status: activity.activityType as OrderStatus,
        lastUpdate: activity.description,
        createdAt: activity.createdAt,
        type: activity.activityType,
        performedById: activity.performedById,
        metadata: activity.metadata,
        orderProductType: activity.orderProductType,
      }))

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
    } else {
      // Handle undefined case (error or no data)
      if (currentPage === 1) {
        setAllActivities([])
      }
      setHasMoreActivities(false)
    }
  }, [activitiesData, currentPage])

  // Keep order detail caches in sync with latest activities
  // Note: We don't invalidate getRecentOrders/getAllOrders here to avoid duplicate calls - they refresh on their own schedule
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
          utils.buyer.getOrderDetail.invalidate({ orderId })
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

  // All filtering is now done on the backend
  // OFFER_ACCEPTED activities are already filtered:
  // - Only shown if seller accepted buyer's counter offer (isCounterOffer === true)
  // - Excluded if buyer accepted seller's offer directly (isCounterOffer !== true)
  const visibleActivities = allActivities

  // Helper: only use order badge class when status is a known order status
  const ORDER_STATUS_KEYS = [
    "ORDER_PENDING",
    "ORDER_CONFIRMED",
    "ORDER_DISPATCHED",
    "ORDER_ARRIVED",
    "BUYER_ON_WAY",
    "BUYER_ARRIVED",
    "ORDER_DELIVERED",
    "ORDER_CANCELLED",
    "ORDER_EXPIRED",
    "ORDER_SCHEDULED",
  ]
  const getSafeOrderBadgeClass = (status: string) => {
    return ORDER_STATUS_KEYS.includes(status)
      ? getOrderBadgeClass(status as unknown as OrderStatus)
      : ""
  }

  let activitiesContent: React.ReactNode
  if (isLoading && currentPage === 1) {
    activitiesContent = (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-8" />
      </div>
    )
  } else if (visibleActivities.length === 0) {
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
        {visibleActivities.map((track) => {
          const translate = t
          return (
            <button
              key={track.id}
              className="w-full rounded-lg border p-3 text-left transition-colors hover:bg-gray-50/50"
              type="button"
              onClick={() => {
                const trackType = String(track.type || "")
                if (trackType.includes("OFFER_SUBMITTED")) {
                  router.push(
                    `/${locale}/client/orders/${track.orderId}/negotiate`
                  )
                } else {
                  router.push(`/${locale}/client/orders/${track.orderId}`)
                }
              }}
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
                      <div className="mt-1">
                        {(() => {
                          const trackType = String(track.type || "")
                          // Special handling for buyer-transport activities
                          if (trackType.includes("BUYER_ON_WAY")) {
                            return (
                              <Badge
                                className={`text-xs ${getSafeOrderBadgeClass("BUYER_ON_WAY")}`}
                              >
                                {translate("orderActivities.buyerOnWay")}
                              </Badge>
                            )
                          }
                          if (trackType.includes("BUYER_ARRIVED")) {
                            return (
                              <Badge
                                className={`text-xs ${getSafeOrderBadgeClass("BUYER_ARRIVED")}`}
                              >
                                {translate("orderActivities.buyerArrived")}
                              </Badge>
                            )
                          }
                          if (trackType.includes("ORDER_DELIVERED")) {
                            return (
                              <Badge
                                className={`text-xs ${getSafeOrderBadgeClass("ORDER_DELIVERED")}`}
                              >
                                {translate("orderActivities.delivered")}
                              </Badge>
                            )
                          }
                          if (
                            trackType.includes("OFFER_SUBMITTED") ||
                            trackType.includes("OFFER_SENT")
                          ) {
                            // Show offer count UI with green background (consistent with ContractActivityCard)
                            // Note: OrderActivities doesn't have metadata.offersCount, so default to 1
                            return (
                              <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                                <Bell className="size-3" />
                                {translate("orderActivities.oneOffer")}
                              </span>
                            )
                          }
                          // OFFER_ACCEPTED: Backend only returns OFFER_ACCEPTED where seller accepted buyer's counter
                          // (isCounterOffer === true), so performedById will always be seller, not buyer
                          if (trackType.includes("OFFER_ACCEPTED")) {
                            return (
                              <Badge
                                className={`bg-green-100 text-xs text-green-800`}
                              >
                                {translate("orderActivities.offerAccepted")}
                              </Badge>
                            )
                          }
                          // Seller-notified only events should not render special buyer-side tags
                          if (trackType.includes("OFFER_COUNTERED")) {
                            const statusForBadge = ORDER_STATUS_KEYS.includes(
                              String(track.status)
                            )
                              ? (track.status as OrderStatus)
                              : ("ORDER_PENDING" as OrderStatus)
                            return (
                              <Badge
                                className={`text-xs ${getSafeOrderBadgeClass(String(track.status))}`}
                              >
                                {t(`orderListItem.status.${statusForBadge}`, {
                                  defaultValue:
                                    getOrderStatusText(statusForBadge),
                                })}
                              </Badge>
                            )
                          }
                          const statusForBadge = ORDER_STATUS_KEYS.includes(
                            String(track.status)
                          )
                            ? (track.status as OrderStatus)
                            : ("ORDER_PENDING" as OrderStatus)
                          return (
                            <Badge
                              className={`text-xs ${getSafeOrderBadgeClass(String(track.status))}`}
                            >
                              {t(`orderListItem.status.${statusForBadge}`, {
                                defaultValue:
                                  getOrderStatusText(statusForBadge),
                              })}
                            </Badge>
                          )
                        })()}
                      </div>
                      <div className="mt-1 space-y-0.5">
                        {formatActivityDetails(track).map((detail, idx) => {
                          const raw = detail.value
                          const translatedValue =
                            raw === "Offer Received"
                              ? translate("orderActivities.offerReceived")
                              : raw === "Offer Accepted"
                                ? translate("orderActivities.offerAccepted")
                                : raw === "Order has been delivered to you." ||
                                    raw === "Order has been delivered to you"
                                  ? translate(
                                      "orderActivities.descriptionDeliveredToYou"
                                    )
                                  : raw === "Buyer reached at the farm." ||
                                      raw === "Buyer reached at the farm"
                                    ? translate(
                                        "orderActivities.descriptionBuyerReachedAtFarm"
                                      )
                                    : raw ===
                                          "Buyer started the ride to pick up the order." ||
                                        raw ===
                                          "Buyer started the ride to pick up the order"
                                      ? translate(
                                          "orderActivities.descriptionBuyerStartedRide"
                                        )
                                      : raw
                          return (
                            <div
                              key={idx}
                              className="flex gap-2 text-xs text-muted-foreground"
                            >
                              {detail.key ? (
                                <>
                                  <span className="font-medium">
                                    {detail.key}:
                                  </span>
                                  <span>{translatedValue}</span>
                                </>
                              ) : (
                                <span>{translatedValue}</span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {formatDateTime(track.createdAt)}
                      </span>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <span className="block">
                        {getTranslatedRelativeTime(track.createdAt, translate)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </button>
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
        {/* <Separator className="my-4" />
        <p className="text-xs text-muted-foreground">
          Driver shares live location via WhatsApp. Only recent deliveries and
          active shipments shown.
        </p> */}
      </CardContent>
    </Card>
  )
}
