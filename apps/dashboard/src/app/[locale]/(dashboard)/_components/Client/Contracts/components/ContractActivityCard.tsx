"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { formatRelativeCompact } from "@package/utils"
import {
  Bell,
  Calendar,
  Clock,
  FileText,
  Package,
  TrendingUp,
  Users,
} from "lucide-react"
import { useRouter } from "next/navigation"

import type { ContractStatus, OrderStatus } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import { MockContracts } from "@/lib/mock/contracts"
import {
  getContractBadgeClass,
  getContractStatusText,
  getOrderBadgeClass,
  getOrderStatusText,
} from "@/lib/statusUtils"

// Use unified ActivityType from schema for typing
type ContractActivityType = string | "ORDER_ACTIVITY"

type ActivityItem = {
  id: string
  type: ContractActivityType | "ORDER_ACTIVITY"
  title: string
  description: string
  timestamp: string
  contractId?: string
  orderId?: string
  status?: ContractStatus | OrderStatus
  metadata?: {
    productType?: string
    quantity?: string
    amount?: string
    deliveryDate?: string
    bidsCount?: number
  }
}

// Build activities from centralized mock data to keep IDs in sync
const recentContractActivities: ActivityItem[] = (() => {
  const recent = MockContracts.getRecentContracts()
  const items: ActivityItem[] = []
  recent.forEach((c) => {
    const acts = MockContracts.getActivitiesForContract(c.id)
    acts.forEach((a) => {
      items.push({
        id: a.id,
        type: a.activityType as string,
        title: a.activityType.replace(/_/g, " "),
        description: a.description,
        timestamp: a.createdAt,
        contractId: a.contractId,
      })
    })
  })
  // Newest first
  return items.sort(
    (x, y) => new Date(y.timestamp).getTime() - new Date(x.timestamp).getTime()
  )
})()

interface ContractActivityCardProps {
  // Deprecated: retained for backward compatibility; load-more UI is always used.
  _showViewAll?: boolean
  // Initial number of items to show
  maxItems?: number
}

export function ContractActivityCard({
  maxItems = 5,
}: ContractActivityCardProps): JSX.Element {
  const router = useRouter()
  const { locale } = useLocale()
  const [visibleCount, setVisibleCount] = useState(maxItems)

  const formatTimestamp = (iso: string): string => formatRelativeCompact(iso)

  // Absolute date + time (match order activities formatting)
  const formatDate = (iso: string): string => {
    try {
      return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(iso))
    } catch {
      return iso
    }
  }

  // Display control: allowed activity types for contracts (from env)
  const ALLOWED_CONTRACT_ACTIVITY_TYPES: (
    | ContractActivityType
    | "ORDER_ACTIVITY"
  )[] = (() => {
    try {
      const raw = process.env.NEXT_PUBLIC_ALLOWED_CONTRACT_ACTIVITY_TYPES
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })()

  const getActivityIcon = (
    type: ContractActivityType | "ORDER_ACTIVITY"
  ): JSX.Element => {
    const t = String(type)
    if (t === "ORDER_ACTIVITY") return <Package className="size-4 text-white" />
    if (t.includes("BID_")) return <Users className="size-4 text-white" />
    if (t.includes("PAUSED")) return <Clock className="size-4 text-white" />
    if (t.includes("CANCELLED") || t.includes("EXPIRED"))
      return <TrendingUp className="size-4 text-white" />
    if (t.includes("CONFIRMED") || t.includes("ACTIVE"))
      return <FileText className="size-4 text-white" />
    return <Calendar className="size-4 text-white" />
  }

  const getActivityColor = (
    type: ContractActivityType | "ORDER_ACTIVITY"
  ): string => {
    const t = String(type)
    if (t === "ORDER_ACTIVITY") return "bg-blue-500"
    if (
      t.includes("CANCELLED") ||
      t.includes("EXPIRED") ||
      t.includes("REJECTED")
    )
      return "bg-red-500"
    if (t.includes("PAUSED")) return "bg-orange-500"
    if (
      t.includes("CONFIRMED") ||
      t.includes("ACTIVE") ||
      t.includes("ACCEPTED")
    )
      return "bg-green-500"
    if (t.includes("BID_")) return "bg-blue-500"
    return "bg-gray-500"
  }

  // Fallback status derivation so a badge is always present
  const deriveStatusFromType = (
    type: ContractActivityType | "ORDER_ACTIVITY"
  ): { kind: "order" | "contract"; status: OrderStatus | ContractStatus } => {
    if (type === "ORDER_ACTIVITY") {
      return { kind: "order", status: "ORDER_PENDING" as OrderStatus }
    }

    // Map contract activity types to a contract status
    const t = String(type)
    if (t.includes("CONFIRMED"))
      return {
        kind: "contract",
        status: "CONTRACT_CONFIRMED" as ContractStatus,
      }
    if (t.includes("ACTIVE"))
      return { kind: "contract", status: "CONTRACT_ACTIVE" as ContractStatus }
    if (t.includes("PAUSED"))
      return { kind: "contract", status: "CONTRACT_PAUSED" as ContractStatus }
    if (t.includes("CANCELLED"))
      return {
        kind: "contract",
        status: "CONTRACT_CANCELLED" as ContractStatus,
      }
    if (t.includes("EXPIRED"))
      return { kind: "contract", status: "CONTRACT_EXPIRED" as ContractStatus }
    return { kind: "contract", status: "CONTRACT_PENDING" as ContractStatus }
  }

  const getTitleColorClass = (
    status?: ContractStatus | OrderStatus
  ): string => {
    if (!status) return ""
    const s = String(status)
    if (
      s.includes("CANCELLED") ||
      s.includes("EXPIRED") ||
      s.includes("TERMINATED")
    ) {
      return "text-red-600"
    }
    if (
      s.includes("DELIVERED") ||
      s.includes("CONFIRMED") ||
      s.includes("COMPLETED") ||
      s.includes("RESUMED") ||
      s.includes("ACTIVE")
    ) {
      return "text-green-600"
    }
    return ""
  }

  const handleLoadMore = (): void => {
    setVisibleCount((prev) =>
      Math.min(prev + 5, recentContractActivities.length)
    )
  }

  const handleViewContract = (contractId: string): void => {
    router.push(`/${locale}/client/contracts/${contractId}`)
  }

  const handleViewOrder = (orderId: string): void => {
    router.push(`/${locale}/client/orders/${orderId}`)
  }

  const displayActivities = recentContractActivities
    .filter(
      (a) =>
        ALLOWED_CONTRACT_ACTIVITY_TYPES.length === 0 ||
        ALLOWED_CONTRACT_ACTIVITY_TYPES.includes(a.type)
    )
    .slice(0, visibleCount)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Contract Activities</span>
        </CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">
          Includes both contract events and their generated order activities.
          Contract orders are auto-created after a bid is accepted with status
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
                onClick={() => {
                  const isOrderType =
                    activity.type === "ORDER_ACTIVITY" ||
                    activity.type.startsWith("ORDER_") ||
                    Boolean(activity.orderId)
                  if (isOrderType && activity.orderId) {
                    handleViewOrder(activity.orderId)
                    return
                  }
                  if (activity.contractId) {
                    handleViewContract(activity.contractId)
                  }
                }}
              >
                <div
                  className={`rounded-full p-2 ${getActivityColor(activity.type)}`}
                >
                  {getActivityIcon(activity.type)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4
                        className={`text-sm font-medium ${getTitleColorClass(activity.status)}`}
                      >
                        {activity.title}
                      </h4>
                      {(() => {
                        const normalize = (s: string) =>
                          s
                            .toLowerCase()
                            .replace(/[_\s]+/g, " ")
                            .trim()
                        const hasDescription = Boolean(activity.description)
                        const showDesc =
                          hasDescription &&
                          normalize(activity.description as string) !==
                            normalize(activity.title)
                        return showDesc ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {activity.description}
                          </p>
                        ) : null
                      })()}

                      {(activity.contractId || activity.orderId) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          {activity.contractId && (
                            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-700">
                              Contract:{" "}
                              <span className="font-mono">
                                {activity.contractId}
                              </span>
                            </span>
                          )}
                          {activity.orderId && (
                            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-700">
                              Order:{" "}
                              <span className="font-mono">
                                {activity.orderId}
                              </span>
                            </span>
                          )}
                        </div>
                      )}

                      {activity.metadata && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          {activity.metadata.productType && (
                            <span>{activity.metadata.productType}</span>
                          )}
                          {activity.metadata.quantity && (
                            <>
                              <span>•</span>
                              <span>{activity.metadata.quantity}</span>
                            </>
                          )}
                          {activity.metadata.amount && (
                            <>
                              <span>•</span>
                              <span className="font-medium text-green-600">
                                {activity.metadata.amount}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                      {/* Absolute date shown on the left under content */}
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {formatDate(activity.timestamp)}
                      </div>
                    </div>

                    <div className="text-right text-xs text-muted-foreground">
                      <div>{formatTimestamp(activity.timestamp)}</div>
                      {(() => {
                        const hasExplicit = Boolean(activity.status)
                        const derived = hasExplicit
                          ? (() => {
                              const kindCandidate: "order" | "contract" =
                                activity.type === "ORDER_ACTIVITY" ||
                                String(activity.type).startsWith("ORDER_") ||
                                activity.orderId
                                  ? "order"
                                  : "contract"
                              const statusCandidate = activity.status as
                                | OrderStatus
                                | ContractStatus
                              return {
                                kind: kindCandidate,
                                status: statusCandidate,
                              }
                            })()
                          : deriveStatusFromType(activity.type)
                        const { kind, status } = derived
                        const badgeClass =
                          kind === "order"
                            ? getOrderBadgeClass(
                                status as OrderStatus,
                                activity.metadata?.bidsCount
                              )
                            : getContractBadgeClass(status as ContractStatus)
                        const badgeText =
                          kind === "order"
                            ? getOrderStatusText(status as OrderStatus)
                            : getContractStatusText(status as ContractStatus)
                        const bidsCount = activity.metadata?.bidsCount ?? 0
                        return (
                          <div className="mt-1 flex items-center justify-end gap-2">
                            <Badge className={`text-xs ${badgeClass}`}>
                              {badgeText}
                            </Badge>
                            {((kind === "order" &&
                              status === "ORDER_PENDING") ||
                              (kind === "contract" &&
                                status === "CONTRACT_PENDING")) &&
                            bidsCount > 0 ? (
                              <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                                <Bell className="size-3" />
                                {bidsCount} Bid{bidsCount > 1 ? "s" : ""}
                              </span>
                            ) : null}
                          </div>
                        )
                      })()}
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
