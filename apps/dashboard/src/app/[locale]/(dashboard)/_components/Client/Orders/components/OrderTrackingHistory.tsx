"use client"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { MessageCircle } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDate,
  formatDateTime,
  formatSmartDate,
  formatTime,
  getOrderBadgeClass,
  getOrderStatusDescription,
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

  // Get status styling and icon using centralized utilities
  const getStatusInfo = (status: OrderStatus) => {
    return {
      color: getOrderBadgeClass(status),
      icon: getOrderStatusIcon(status),
      description: getOrderStatusDescription(status),
    }
  }

  const currentStatusInfo = getStatusInfo(currentStatus)

  return (
    <Card className="border-l-4 border-l-indigo-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-indigo-50 to-blue-50">
        <CardTitle className="flex items-center text-indigo-900">
          Order Tracking History
        </CardTitle>
        <p className="text-sm text-indigo-700">
          Order progress through key stages
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Current Status Display */}
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex flex-col items-center gap-2">
              <Badge className={`${currentStatusInfo.color} shrink-0`}>
                {getOrderStatusText(currentStatus)}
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
                    const text = encodeURIComponent(
                      `Hello, please share your WhatsApp live location for order ${tracking.orderId}. This will help track the delivery in real time.`
                    )
                    const waUrl = phoneDigits
                      ? `https://wa.me/${phoneDigits}?text=${text}`
                      : null
                    if (!waUrl) return null
                    return (
                      <>
                        <Button
                          className="w-full bg-green-600 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8"
                          onClick={() => window.open(waUrl, "_blank")}
                        >
                          <MessageCircle className="mr-2 size-4" />
                          Ask Driver to Share Live Location
                        </Button>
                        <p className="mt-2 text-xs text-indigo-700">
                          Click to open WhatsApp and ask the driver to share
                          their live location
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
                      label: "Buyer reached",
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
                            {stage.label}
                            {isCancelled && " (Cancelled)"}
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
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Stage descriptions */}
                  {(stage.key === "ORDER_CREATED" ||
                    stage.key === "ORDER_PENDING") && (
                    <p className="text-sm">
                      Order has been created and is awaiting next steps.
                    </p>
                  )}
                  {stage.key === "ORDER_SCHEDULED" && (
                    <div className="text-sm">
                      Scheduled for delivery
                      {stage.time ? (
                        <>
                          {" "}
                          on{" "}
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
                      Order confirmed. Preparing for dispatch.
                    </p>
                  )}
                  {stage.key === "ORDER_DISPATCHED" && (
                    <>
                      <p className="text-sm">
                        Order is on the way to the drop-off location.
                      </p>
                      {/* Show driver info if order is currently dispatched */}
                      {currentStatus === "ORDER_DISPATCHED" &&
                        (tracking.driverName ||
                          tracking.driverPhone ||
                          tracking.vehicleNumber) && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {tracking.driverName
                              ? `Driver: ${tracking.driverName}`
                              : ""}
                            {tracking.driverPhone
                              ? `${tracking.driverName ? " • " : ""}WhatsApp: ${tracking.driverPhone}`
                              : ""}
                            {tracking.vehicleNumber
                              ? `${tracking.driverName || tracking.driverPhone ? " • " : ""}Vehicle: ${tracking.vehicleNumber}`
                              : ""}
                          </p>
                        )}
                    </>
                  )}
                  {stage.key === "BUYER_ON_WAY" && (
                    <p className="text-sm">
                      Vehicle is on the way to pick up the order from the
                      seller.
                    </p>
                  )}
                  {stage.key === "BUYER_ARRIVED" && (
                    <p className="text-sm">
                      Vehicle reached at the pickup location.
                    </p>
                  )}
                  {stage.key === "ORDER_ARRIVED" && (
                    <p className="text-sm">
                      Order has arrived at the destination.
                    </p>
                  )}
                  {stage.key === "ORDER_DELIVERED" && (
                    <p className="text-sm">Order delivered successfully.</p>
                  )}
                </div>
              </div>
            )
          })}

          {/* Cancellation Information */}
          {currentStatus === "ORDER_CANCELLED" && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
              <h4 className="mb-2 font-semibold text-red-800">
                Cancellation Details
              </h4>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Cancelled by:</span>{" "}
                  {tracking.cancelledBy}
                </p>
                <p>
                  <span className="font-medium">Cancelled at stage:</span>{" "}
                  {tracking.cancelledAtStage
                    ? getOrderStatusText(tracking.cancelledAtStage)
                    : "N/A"}
                </p>
                {tracking.cancellationReason && (
                  <p>
                    <span className="font-medium">Reason:</span>{" "}
                    {tracking.cancellationReason}
                  </p>
                )}
                {tracking.timeline.cancelledAt && (
                  <div>
                    <span className="font-medium">Cancelled on:</span>{" "}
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
