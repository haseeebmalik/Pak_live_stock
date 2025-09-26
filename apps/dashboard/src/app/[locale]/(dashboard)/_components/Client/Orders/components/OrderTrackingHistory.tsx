"use client"

import type { ComponentType } from "react"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, CheckCircle, Clock, Truck } from "lucide-react"

import type { $Enums } from "@package/db"

type OrderStatus = $Enums.OrderStatus

type OrderTimeline = {
  placedAt: string
  confirmedAt?: string
  dispatchedAt?: string
  arrivedAt?: string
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
  whatsappLocationLink?: string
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

  // Deterministic date/time formatting to avoid hydration mismatches
  const formatDate = (iso?: string) => {
    if (!iso) return null
    try {
      const date = new Date(iso)
      if (isNaN(date.getTime())) return iso
      const year = date.getUTCFullYear()
      const month = String(date.getUTCMonth() + 1).padStart(2, "0")
      const day = String(date.getUTCDate()).padStart(2, "0")
      return `${month}/${day}/${year}`
    } catch {
      return iso
    }
  }

  const formatTime = (iso?: string) => {
    if (!iso) return null
    try {
      const date = new Date(iso)
      if (isNaN(date.getTime())) return ""
      let hours = date.getUTCHours()
      const minutes = String(date.getUTCMinutes()).padStart(2, "0")
      const ampm = hours >= 12 ? "PM" : "AM"
      hours = hours % 12
      hours = hours ? hours : 12 // 0 should be 12
      const hoursStr = String(hours).padStart(2, "0")
      return `${hoursStr}:${minutes} ${ampm}`
    } catch {
      return ""
    }
  }

  // Get status styling and icon
  const getStatusInfo = (status: OrderStatus) => {
    const statusMap: Record<
      OrderStatus,
      {
        color: string
        icon: ComponentType<{ className?: string }>
        description: string
      }
    > = {
      ORDER_PENDING: {
        color: "bg-gray-100 text-gray-800",
        icon: Clock,
        description: "Order placed, awaiting bids/confirmation",
      },
      ORDER_SCHEDULED: {
        color: "bg-gray-100 text-gray-800",
        icon: Clock,
        description: "Order scheduled, awaiting dispatch",
      },
      ORDER_EXPIRED: {
        color: "bg-orange-100 text-orange-800",
        icon: Clock,
        description: "Order expired - no bids received",
      },
      ORDER_CONFIRMED: {
        color: "bg-blue-100 text-blue-800",
        icon: CheckCircle,
        description: "Order confirmed, preparing for dispatch",
      },
      ORDER_DISPATCHED: {
        color: "bg-blue-100 text-blue-800",
        icon: Truck,
        description: "Order dispatched to delivery location",
      },
      ORDER_ARRIVED: {
        color: "bg-purple-100 text-purple-800",
        icon: Truck,
        description: "Order arrived at destination",
      },
      ORDER_DELIVERED: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        description: "Delivered successfully",
      },
      ORDER_CANCELLED: {
        color: "bg-red-100 text-red-800",
        icon: AlertTriangle,
        description: "Order cancelled",
      },
    }
    return statusMap[status]
  }

  const currentStatusInfo = getStatusInfo(currentStatus)
  const StatusIcon = currentStatusInfo.icon

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <StatusIcon className="mr-2 size-5" />
          Order Tracking History
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Order progress through key stages
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Current Status Display */}
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <Badge
              className={`${currentStatusInfo.color} mb-2 px-4 py-2 text-base`}
            >
              {currentStatus.replaceAll("_", " ")}
            </Badge>
            <p className="text-sm text-muted-foreground">
              {currentStatusInfo.description}
            </p>

            {currentStatus === "ORDER_DISPATCHED" && showWhatsAppButton && (
              <>
                {tracking.whatsappLocationLink ? (
                  <div className="mt-3 space-y-2">
                    <a
                      className="inline-block"
                      href={tracking.whatsappLocationLink}
                      rel="noreferrer noopener"
                      target="_blank"
                    >
                      <span className="inline-flex items-center rounded-md bg-green-600 px-4 py-2 text-sm text-white transition-colors hover:bg-green-700">
                        Open WhatsApp Live Location
                      </span>
                    </a>
                    <p className="text-xs text-muted-foreground">
                      Driver shares live location via WhatsApp. If the link is
                      missing, ask the driver to share it.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3">
                    <p className="text-sm text-amber-900">
                      Ask the driver to share their WhatsApp live location so
                      you can track the delivery in real time. Once shared, the
                      link will appear here.
                    </p>
                    {(() => {
                      const phoneDigits = (tracking.driverPhone || "").replace(
                        /\D/g,
                        ""
                      )
                      const text = encodeURIComponent(
                        `Hello, please share your WhatsApp live location for order ${tracking.orderId}.`
                      )
                      const waUrl = phoneDigits
                        ? `https://wa.me/${phoneDigits}?text=${text}`
                        : null
                      if (!waUrl) return null
                      return (
                        <div className="mt-2">
                          <a
                            className="inline-block"
                            href={waUrl}
                            rel="noreferrer noopener"
                            target="_blank"
                          >
                            <span className="inline-flex items-center rounded-md bg-green-600 px-4 py-2 text-sm text-white transition-colors hover:bg-green-700">
                              Message Driver on WhatsApp
                            </span>
                          </a>
                        </div>
                      )
                    })()}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Timeline */}
          {[
            {
              key: "ORDER_CREATED",
              label: "Order Created",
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
              label: "Order Confirmed",
              time: tracking.timeline.confirmedAt,
              extra: null as string | null,
            },
            {
              key: "ORDER_DISPATCHED",
              label: "Order Dispatched",
              time: tracking.timeline.dispatchedAt,
              extra: null as string | null,
            },
            {
              key: "ORDER_ARRIVED",
              label: "Arrived at Destination",
              time: tracking.timeline.arrivedAt,
              extra: null as string | null,
            },
            {
              key: "ORDER_DELIVERED",
              label: "Order Delivered",
              time: tracking.timeline.deliveredAt,
              extra: null as string | null,
            },
          ].map((stage) => {
            // Map stage key to OrderStatus for styling
            const statusKey =
              stage.key === "ORDER_CREATED"
                ? "ORDER_PENDING"
                : (stage.key as OrderStatus)
            const info = getStatusInfo(statusKey)
            const Icon = info.icon
            const isDone = Boolean(stage.time)
            const isCancelled =
              currentStatus === "ORDER_CANCELLED" &&
              tracking.cancelledAtStage === statusKey

            return (
              <div key={stage.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  {(() => {
                    let bgClass = "bg-gray-300"
                    if (isCancelled) {
                      bgClass = "bg-red-500"
                    } else if (isDone) {
                      bgClass = "bg-green-500"
                    }

                    const iconColor =
                      isCancelled || isDone ? "text-white" : "text-gray-600"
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
                        <>
                          <p>{formatDate(stage.time as string)}</p>
                          <p>{formatTime(stage.time as string)}</p>
                        </>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Stage descriptions */}
                  {(stage.key === "ORDER_CREATED" ||
                    stage.key === "ORDER_PENDING") && (
                    <p className="text-sm">
                      Your order has been created and is awaiting next steps.
                    </p>
                  )}
                  {stage.key === "ORDER_SCHEDULED" && (
                    <p className="text-sm">
                      Scheduled for delivery
                      {stage.time ? ` on ${formatDate(stage.time)}` : ""}
                      {stage.extra ? ` • ${stage.extra}` : ""}
                    </p>
                  )}
                  {stage.key === "ORDER_CONFIRMED" && (
                    <p className="text-sm">
                      Seller confirmed your order. Preparing for dispatch.
                    </p>
                  )}
                  {stage.key === "ORDER_DISPATCHED" && (
                    <>
                      <p className="text-sm">
                        Order is on the way to the drop-off location.
                      </p>
                      {(tracking.driverName ||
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
                  {tracking.cancelledAtStage?.replaceAll("_", " ")}
                </p>
                {tracking.cancellationReason && (
                  <p>
                    <span className="font-medium">Reason:</span>{" "}
                    {tracking.cancellationReason}
                  </p>
                )}
                {tracking.timeline.cancelledAt && (
                  <p>
                    <span className="font-medium">Cancelled on:</span>{" "}
                    {formatDate(tracking.timeline.cancelledAt)}{" "}
                    {formatTime(tracking.timeline.cancelledAt)}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
