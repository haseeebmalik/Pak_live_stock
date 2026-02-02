"use client"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { MessageCircle } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { $Enums } from "@package/db"

import {
  formatDate,
  formatDateTime,
  formatSmartDate,
  formatTime,
  getOrderBadgeClass,
  getOrderStatusIcon,
  getOrderStatusText,
} from "@/lib/buyerStatusAndDateUtils"

type OrderStatus = $Enums.OrderStatus

type OrderTimeline = {
  placedAt: string
  confirmedAt?: string
  dispatchedAt?: string
  arrivedAt?: string
  buyerOnWayAt?: string
  buyerArrivedAt?: string
  deliveredAt?: string
  cancelledAt?: string
  // For scheduled orders (contract)
  scheduledFor?: string // ISO date/time to show delivery date
  scheduledWindow?: string // e.g., "08:00–10:00 PKT"
  // For independent orders explicit pending timestamp
  pendingAt?: string
}

type OrderTrackingInfo = {
  orderId: string
  status: OrderStatus
  isRecurringOrder?: boolean
  hasOwnVehicle?: boolean
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  timeline: OrderTimeline
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus
}

type OrderTrackingHistoryProps = {
  tracking: OrderTrackingInfo
  showWhatsAppButton?: boolean
}

export function OrderTrackingHistory({
  tracking,
  showWhatsAppButton = true,
}: OrderTrackingHistoryProps) {
  const currentStatus = tracking.status

  // Using centralized time formatting from statusUtils

  // Get status styling and icon using centralized utilities; descriptions come from i18n
  const getStatusInfo = (status: OrderStatus) => {
    const descriptionKey = `tracking.statusDescriptions.${status}` as const
    return {
      color: getOrderBadgeClass(status),
      icon: getOrderStatusIcon(status),
      description: t(descriptionKey),
    }
  }

  const { t } = useTranslation("orderDetail")
  const currentStatusInfo = getStatusInfo(currentStatus)

  return (
    <Card className="border-l-4 border-l-indigo-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-indigo-50 to-blue-50">
        <CardTitle className="flex items-center text-indigo-900">
          {t("tracking.title")}
        </CardTitle>
        <p className="text-sm text-indigo-700">{t("tracking.description")}</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Current Status Display */}
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex flex-col items-center gap-2">
              <Badge className={`${currentStatusInfo.color} shrink-0`}>
                {t(`tracking.statuses.${currentStatus}` as const) ||
                  getOrderStatusText(currentStatus)}
              </Badge>
              <p className="text-center text-sm text-muted-foreground">
                {currentStatusInfo.description}
              </p>
            </div>

            {/* WhatsApp prompt for Seller Transport Orders (only when seller arranges transport) */}
            {(currentStatus === "ORDER_DISPATCHED" ||
              currentStatus === "ORDER_ARRIVED") &&
              showWhatsAppButton &&
              tracking.driverPhone &&
              tracking.orderId && (
                <div className="mt-6 border-t border-indigo-200 pt-6">
                  {(() => {
                    const phoneDigits = (tracking.driverPhone || "").replace(
                      /\D/g,
                      ""
                    )

                    const waUrl = phoneDigits
                      ? `https://wa.me/${phoneDigits}`
                      : null
                    if (!waUrl) return null
                    return (
                      <>
                        <div className="flex justify-center lg:justify-center">
                          <Button
                            className="w-full bg-green-600 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8 lg:mx-auto"
                            onClick={() => window.open(waUrl, "_blank")}
                          >
                            <MessageCircle className="mr-2 size-4" />
                            {t("tracking.askDriverShareLocation")}
                          </Button>
                        </div>
                        <p className="mt-2 text-center text-xs text-indigo-700">
                          {t("tracking.askDriverShareLocationHint")}
                        </p>
                      </>
                    )
                  })()}
                </div>
              )}
          </div>

          {/* Timeline */}
          {(() => {
            // Check if this is buyer transport - use hasOwnVehicle flag
            const isBuyerTransport = tracking.hasOwnVehicle === true

            return [
              {
                key: "ORDER_CREATED",
                label: "Created",
                time: tracking.timeline.placedAt,
                extra: null as string | null,
              },
              // Show either Pending (independent) or Scheduled (recurring)
              ...(tracking.isRecurringOrder
                ? ([
                    {
                      key: "ORDER_SCHEDULED",
                      label: "Scheduled",
                      time: tracking.timeline.scheduledFor,
                      extra: tracking.timeline.scheduledWindow ?? null,
                    },
                  ] as const)
                : ([
                    {
                      key: "ORDER_PENDING",
                      label: "Pending",
                      time: tracking.timeline.pendingAt,
                      extra: null as string | null,
                    },
                  ] as const)),
              {
                key: "ORDER_CONFIRMED",
                label: "Confirmed",
                time: tracking.timeline.confirmedAt,
                extra: null as string | null,
              },
              ...(isBuyerTransport
                ? [
                    {
                      key: "BUYER_ON_WAY",
                      label: "Buyer On Way",
                      time: tracking.timeline.buyerOnWayAt,
                      extra: null as string | null,
                    },
                    {
                      key: "BUYER_ARRIVED",
                      label: "Buyer Arrived",
                      time: tracking.timeline.buyerArrivedAt,
                      extra: null as string | null,
                    },
                  ]
                : [
                    {
                      key: "ORDER_DISPATCHED",
                      label: "Dispatched",
                      time: tracking.timeline.dispatchedAt,
                      extra: null as string | null,
                    },
                    {
                      key: "ORDER_ARRIVED",
                      label: "Arrived",
                      time: tracking.timeline.arrivedAt,
                      extra: null as string | null,
                    },
                  ]),
              {
                key: "ORDER_DELIVERED",
                label: "Delivered",
                time: tracking.timeline.deliveredAt,
                extra: null as string | null,
              },
            ]
          })().map((stage) => {
            // Map stage key to OrderStatus for styling
            const statusKey =
              stage.key === "ORDER_CREATED"
                ? "ORDER_PENDING"
                : (stage.key as OrderStatus)
            const info = getStatusInfo(statusKey)
            const Icon = info.icon
            const isDone = Boolean(stage.time)
            // Show cancelled only on the latest stage that was reached
            // Find the latest stage that has a timestamp (was actually reached)
            // Use hasOwnVehicle flag to determine transport type
            const isBuyerTransport = tracking.hasOwnVehicle === true

            const stages = [
              { key: "ORDER_CREATED", time: tracking.timeline.placedAt },
              ...(tracking.isRecurringOrder
                ? [
                    {
                      key: "ORDER_SCHEDULED",
                      time: tracking.timeline.scheduledFor,
                    },
                  ]
                : [
                    { key: "ORDER_PENDING", time: tracking.timeline.pendingAt },
                  ]),
              { key: "ORDER_CONFIRMED", time: tracking.timeline.confirmedAt },
              ...(isBuyerTransport
                ? [
                    {
                      key: "BUYER_ON_WAY",
                      time: tracking.timeline.buyerOnWayAt,
                    },
                    {
                      key: "BUYER_ARRIVED",
                      time: tracking.timeline.buyerArrivedAt,
                    },
                  ]
                : [
                    {
                      key: "ORDER_DISPATCHED",
                      time: tracking.timeline.dispatchedAt,
                    },
                    { key: "ORDER_ARRIVED", time: tracking.timeline.arrivedAt },
                  ]),
              { key: "ORDER_DELIVERED", time: tracking.timeline.deliveredAt },
            ]

            // Find the latest stage that was reached (has a timestamp)
            // If multiple stages have the same timestamp, prefer the one that appears later in the sequence
            const latestReachedStage = stages.reduce(
              (latest, current) => {
                if (current.time) {
                  if (!latest.time) {
                    return current
                  }
                  // If current has same or later timestamp, prefer current (appears later in sequence)
                  if (
                    new Date(current.time).getTime() >=
                    new Date(latest.time).getTime()
                  ) {
                    return current
                  }
                }
                return latest
              },
              { key: "", time: undefined as string | undefined }
            )

            const isCancelled =
              currentStatus === "ORDER_CANCELLED" &&
              latestReachedStage.key === stage.key

            return (
              <div key={stage.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  {(() => {
                    let bgClass = "bg-gray-100"
                    if (isCancelled) {
                      bgClass = "bg-red-100"
                    } else if (isDone) {
                      bgClass = "bg-green-100"
                    }

                    const iconColor =
                      // Replace nested ternary with clear conditional assignment to satisfy lint rules
                      (() => {
                        let color = "text-gray-600"
                        if (isCancelled) {
                          color = "text-red-800"
                        } else if (isDone) {
                          color = "text-green-800"
                        }
                        return color
                      })()
                    return (
                      <div className={`rounded-full p-2 ${bgClass}`}>
                        <Icon className={`size-4 ${iconColor}`} />
                      </div>
                    )
                  })()}
                  <div className="mt-2 h-8 w-px bg-gray-300" />
                </div>
                <div className="flex-1 pb-6">
                  <div className="mb-2 flex items-start justify-between">
                    <div>
                      {(() => {
                        let titleColor = ""
                        if (isCancelled) {
                          titleColor = "text-red-600"
                        } else if (isDone) {
                          titleColor = "text-green-600"
                        }
                        return (
                          <h4 className={`font-semibold ${titleColor}`}>
                            {t(`tracking.statuses.${stage.key}` as const) ||
                              stage.label}
                            {isCancelled && t("tracking.cancelledSuffix")}
                          </h4>
                        )
                      })()}
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {isDone ? (
                        <div>
                          <div className="text-sm font-medium">
                            {formatDate(stage.time as string)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatTime(stage.time as string)}
                          </div>
                        </div>
                      ) : (
                        <Badge className={getOrderBadgeClass("ORDER_PENDING")}>
                          {t("tracking.pending")}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Stage descriptions */}
                  {(stage.key === "ORDER_CREATED" ||
                    stage.key === "ORDER_PENDING") && (
                    <p className="text-sm">
                      {t("tracking.createdDescription")}
                    </p>
                  )}
                  {stage.key === "ORDER_SCHEDULED" && (
                    <div className="text-sm">
                      {t("tracking.scheduledForDelivery")}
                      {stage.time ? (
                        <>
                          {" "}
                          {t("tracking.scheduledOn")}{" "}
                          <span className="font-medium">
                            {formatSmartDate(stage.time as string)}
                          </span>
                        </>
                      ) : (
                        ""
                      )}
                      {stage.extra ? ` • ${stage.extra}` : ""}
                    </div>
                  )}
                  {stage.key === "ORDER_CONFIRMED" && (
                    <p className="text-sm">
                      {t("tracking.confirmedDescription")}
                    </p>
                  )}
                  {stage.key === "ORDER_DISPATCHED" && (
                    <>
                      <p className="text-sm">
                        {t("tracking.dispatchedDescription")}
                      </p>
                      {/* Show driver info if order is currently dispatched */}
                      {currentStatus === "ORDER_DISPATCHED" &&
                        (tracking.driverName ||
                          tracking.driverPhone ||
                          tracking.vehicleNumber) && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {tracking.driverName
                              ? `${t("tracking.driverLabel")}: ${tracking.driverName}`
                              : ""}
                            {tracking.driverPhone
                              ? `${tracking.driverName ? " • " : ""}${t("tracking.whatsAppLabel")}: ${tracking.driverPhone}`
                              : ""}
                            {tracking.vehicleNumber
                              ? `${tracking.driverName || tracking.driverPhone ? " • " : ""}${t("tracking.vehicleLabel")}: ${tracking.vehicleNumber}`
                              : ""}
                          </p>
                        )}
                    </>
                  )}
                  {stage.key === "BUYER_ON_WAY" && (
                    <p className="text-sm">
                      {t("tracking.buyerOnWayDescription")}
                    </p>
                  )}
                  {stage.key === "BUYER_ARRIVED" && (
                    <p className="text-sm">
                      {t("tracking.buyerArrivedDescription")}
                    </p>
                  )}
                  {stage.key === "ORDER_ARRIVED" && (
                    <p className="text-sm">
                      {t("tracking.arrivedDescription")}
                    </p>
                  )}
                  {stage.key === "ORDER_DELIVERED" && (
                    <p className="text-sm">
                      {t("tracking.deliveredDescription")}
                    </p>
                  )}
                </div>
              </div>
            )
          })}

          {/* Cancellation Information */}
          {currentStatus === "ORDER_CANCELLED" && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
              <h4 className="mb-2 font-semibold text-red-800">
                {t("tracking.cancellationDetails")}
              </h4>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">
                    {t("tracking.cancelledBy")}
                  </span>{" "}
                  {tracking.cancelledBy
                    ? t(
                        `tracking.cancelledByValue.${tracking.cancelledBy}` as const
                      )
                    : t("tracking.na")}
                </p>
                <p>
                  <span className="font-medium">
                    {t("tracking.cancelledAtStage")}
                  </span>{" "}
                  {tracking.cancelledAtStage
                    ? t(
                        `tracking.statuses.${tracking.cancelledAtStage}` as const
                      ) || getOrderStatusText(tracking.cancelledAtStage)
                    : t("tracking.na")}
                </p>
                {tracking.cancellationReason && (
                  <p>
                    <span className="font-medium">{t("tracking.reason")}</span>{" "}
                    {tracking.cancellationReason}
                  </p>
                )}
                {tracking.timeline.cancelledAt && (
                  <div>
                    <span className="font-medium">
                      {t("tracking.cancelledOn")}
                    </span>{" "}
                    {formatDateTime(tracking.timeline.cancelledAt)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
