/* eslint-disable react/jsx-max-depth */

"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { Calendar, Clock, FileText, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"

import type { SellerContractActivity as SellerActivity } from "@/lib/mock/sellerContracts"
import type { SellerContractStatus } from "@/lib/sellerStatusAndDateUtils/statusUtils"
import type { ContractStatus } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import { SellerMockContracts } from "@/lib/mock/sellerContracts"
import {
  formatDateTimeConsistent,
  formatRelativeTimeSeller,
  getSellerContractBadgeClass,
  getSellerContractStatusText,
} from "@/lib/sellerStatusAndDateUtils"

type SellerContractActivityType = SellerActivity["activityType"]

type ActivityItem = {
  id: string
  contractId: string
  type: SellerContractActivityType
  title: string
  description: string
  timestamp: string
  status?: ContractStatus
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

const recentContractActivities: ActivityItem[] = (() => {
  const recent = SellerMockContracts.getRecentContracts()
  const items: ActivityItem[] = []
  recent.forEach((c) => {
    const acts = SellerMockContracts.getActivitiesForContract(c.id)
    acts.forEach((a) => {
      items.push({
        id: a.id,
        contractId: a.contractId,
        type: a.activityType,
        title: a.activityType.replace(/_/g, " "),
        description: a.description,
        timestamp: a.createdAt,
      })
    })
  })
  return items.sort(
    (x, y) => new Date(y.timestamp).getTime() - new Date(x.timestamp).getTime()
  )
})()

// Allowed contract activity types (from env)
const ALLOWED_CONTRACT_ACTIVITY_TYPES: SellerContractActivityType[] = (() => {
  try {
    const raw = process.env.NEXT_PUBLIC_ALLOWED_CONTRACT_ACTIVITY_TYPES
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as SellerContractActivityType[]) : []
  } catch {
    return []
  }
})()

interface SellerContractActivitiesProps {
  maxItems?: number
}

export function SellerContractActivities({
  maxItems = 5,
}: SellerContractActivitiesProps): JSX.Element {
  const router = useRouter()
  const { locale } = useLocale()
  const [visibleCount, setVisibleCount] = useState(maxItems)

  const formatDate = (iso: string): string => formatDateTimeConsistent(iso)

  const getActivityIcon = (type: SellerContractActivityType): JSX.Element => {
    const t = String(type)
    if (t.includes("OFFER_ACCEPTED"))
      return <FileText className="size-4 text-white" />
    if (t.includes("OFFER_COUNTERED") || t.includes("BUYER_COUNTER"))
      return <TrendingUp className="size-4 text-white" />
    if (t.includes("OFFER_SUBMITTED") || t.includes("OFFER_SENT"))
      return <Clock className="size-4 text-white" />
    if (t.includes("PAUSED")) return <Clock className="size-4 text-white" />
    if (t.includes("CANCELLED") || t.includes("EXPIRED"))
      return <TrendingUp className="size-4 text-white" />
    if (t.includes("CONFIRMED") || t.includes("ACTIVE"))
      return <FileText className="size-4 text-white" />
    return <Calendar className="size-4 text-white" />
  }

  const getActivityColor = (type: SellerContractActivityType): string => {
    const t = String(type)
    if (
      t.includes("CANCELLED") ||
      t.includes("EXPIRED") ||
      t.includes("TERMINATED")
    )
      return "bg-red-500"
    if (t.includes("PAUSED")) return "bg-yellow-500"
    if (
      t.includes("OFFER_ACCEPTED") ||
      t.includes("CONFIRMED") ||
      t.includes("ACTIVE")
    )
      return "bg-green-500"
    if (t.includes("OFFER_COUNTERED") || t.includes("BUYER_COUNTER"))
      return "bg-emerald-500"
    if (t.includes("OFFER_SUBMITTED") || t.includes("OFFER_SENT"))
      return "bg-blue-500"
    return "bg-gray-500"
  }

  const displayActivities = recentContractActivities
    .filter(
      (a) =>
        (ALLOWED_CONTRACT_ACTIVITY_TYPES.length === 0 ||
          ALLOWED_CONTRACT_ACTIVITY_TYPES.includes(a.type)) &&
        // Do not show seller-side activities for OFFER_SUBMITTED/SENT
        !String(a.type).includes("OFFER_SUBMITTED") &&
        !String(a.type).includes("OFFER_SENT")
    )
    .slice(0, visibleCount)

  const mapToSellerStatus = (
    t: SellerContractActivityType
  ): SellerContractStatus => {
    if (t.includes("ACTIVE")) return "ACTIVE"
    if (t.includes("PAUSED")) return "PAUSED"
    if (t.includes("CANCELLED")) return "CANCELLED"
    if (t.includes("CONFIRMED")) return "OFFER_ACCEPTED"
    if (
      t.includes("TERMINATED") ||
      t.includes("ENDED") ||
      t.includes("EXPIRED")
    )
      return "COMPLETED"
    return "PENDING_OFFER"
  }

  const handleViewContract = (contractId: string): void => {
    router.push(`/${locale}/seller/contracts/${contractId}`)
  }

  const handleLoadMore = (): void => {
    setVisibleCount((prev) =>
      Math.min(prev + 5, recentContractActivities.length)
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Contract Activities</span>
        </CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">
          Includes both contract events and their generated order activities.
          Contract orders are auto-created after a offer is accepted with status
          Scheduled, and auto-confirmed 24 hours before delivery unless
          cancelled.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayActivities.map((activity, index) => (
            <div key={activity.id}>
              <button
                className="flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-gray-50/50"
                type="button"
                onClick={() => handleViewContract(activity.contractId)}
              >
                <div
                  className={`rounded-full p-2 ${getActivityColor(activity.type)}`}
                >
                  {getActivityIcon(activity.type)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium">{activity.title}</h4>
                      {activity.description &&
                        activity.description.trim().toLowerCase() !==
                          activity.title.trim().toLowerCase() && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {transformSellerDescription(activity.description)}
                          </p>
                        )}

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-700">
                          Contract:{" "}
                          <span className="font-mono">
                            {activity.contractId}
                          </span>
                        </span>
                      </div>

                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {formatDate(activity.timestamp)}
                      </div>
                    </div>

                    <div className="text-right text-xs text-muted-foreground">
                      <div>{formatRelativeTimeSeller(activity.timestamp)}</div>
                      <div className="mt-1 flex items-center justify-end gap-2">
                        {(() => {
                          const t = String(activity.type)
                          if (
                            t.includes("OFFER_SUBMITTED") ||
                            t.includes("OFFER_SENT")
                          ) {
                            return (
                              <Badge className="bg-blue-100 text-xs text-blue-800">
                                Offer Sent
                              </Badge>
                            )
                          }
                          if (t.includes("OFFER_ACCEPTED")) {
                            return (
                              <Badge className="bg-green-100 text-xs text-green-800">
                                Offer Accepted
                              </Badge>
                            )
                          }
                          if (
                            t.includes("OFFER_COUNTERED") ||
                            t.includes("BUYER_COUNTER")
                          ) {
                            return (
                              <Badge className="bg-emerald-100 text-xs text-emerald-800">
                                Offer Countered
                              </Badge>
                            )
                          }
                          const sellerStatus = mapToSellerStatus(activity.type)
                          const label = activity.type.includes("CONFIRMED")
                            ? "Confirmed"
                            : getSellerContractStatusText(sellerStatus)
                          return (
                            <Badge
                              className={`${getSellerContractBadgeClass(sellerStatus)} text-xs`}
                            >
                              {label}
                            </Badge>
                          )
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              </button>

              {index < displayActivities.length - 1 && (
                <Separator className="my-2" />
              )}
            </div>
          ))}
        </div>

        {visibleCount < recentContractActivities.length && (
          <div className="mt-4 border-t pt-4">
            <Button
              className="w-full"
              variant="outline"
              onClick={handleLoadMore}
            >
              Load more
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
