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
  deliveredAt?: string
  cancelledAt?: string
}

type OrderTrackingInfo = {
  orderId: string
  status: OrderStatus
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
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(iso))
    } catch {
      return iso
    }
  }

  const formatTime = (iso?: string) => {
    if (!iso) return null
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        second: undefined,
        hour12: true,
      }).format(new Date(iso))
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
      PENDING: {
        color: "bg-gray-100 text-gray-800",
        icon: Clock,
        description: "Order placed, awaiting bids/confirmation",
      },
      EXPIRED: {
        color: "bg-orange-100 text-orange-800",
        icon: Clock,
        description: "Order expired - no bids received",
      },
      CONFIRMED: {
        color: "bg-blue-100 text-blue-800",
        icon: CheckCircle,
        description: "Order confirmed, preparing for dispatch",
      },
      DISPATCHED: {
        color: "bg-blue-100 text-blue-800",
        icon: Truck,
        description: "Order dispatched to delivery location",
      },
      ARRIVED: {
        color: "bg-purple-100 text-purple-800",
        icon: Truck,
        description: "Order arrived at destination",
      },
      DELIVERED: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        description: "Delivered successfully",
      },
      CANCELLED: {
        color: "bg-red-100 text-red-800",
        icon: AlertTriangle,
        description: "Order cancelled",
      },
      REVIEWED: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        description: "Order completed and reviewed",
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
              {currentStatus.replace("_", " ")}
            </Badge>
            <p className="text-sm text-muted-foreground">
              {currentStatusInfo.description}
            </p>

            {currentStatus === "DISPATCHED" &&
              tracking.whatsappLocationLink &&
              showWhatsAppButton && (
                <div className="mt-3">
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
                </div>
              )}
          </div>

          {/* Timeline */}
          {[
            {
              key: "PENDING" as OrderStatus,
              label: "Order Placed",
              time: tracking.timeline.placedAt,
            },
            {
              key: "CONFIRMED" as OrderStatus,
              label: "Order Confirmed",
              time: tracking.timeline.confirmedAt,
            },
            {
              key: "DISPATCHED" as OrderStatus,
              label: "Order Dispatched",
              time: tracking.timeline.dispatchedAt,
            },
            {
              key: "DELIVERED" as OrderStatus,
              label: "Order Delivered",
              time: tracking.timeline.deliveredAt,
            },
          ].map((stage) => {
            const info = getStatusInfo(stage.key)
            const Icon = info.icon
            const isDone = Boolean(stage.time)
            const isCancelled =
              currentStatus === "CANCELLED" &&
              tracking.cancelledAtStage === stage.key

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
                  {stage.key === "PENDING" && (
                    <p className="text-sm">Your order has been placed.</p>
                  )}
                  {stage.key === "CONFIRMED" && (
                    <p className="text-sm">
                      Seller confirmed your order. Preparing for dispatch.
                    </p>
                  )}
                  {stage.key === "DISPATCHED" && (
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
                  {stage.key === "DELIVERED" && (
                    <p className="text-sm">Order delivered successfully.</p>
                  )}
                </div>
              </div>
            )
          })}

          {/* Cancellation Information */}
          {currentStatus === "CANCELLED" && (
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
                  {tracking.cancelledAtStage?.replace("_", " ")}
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
