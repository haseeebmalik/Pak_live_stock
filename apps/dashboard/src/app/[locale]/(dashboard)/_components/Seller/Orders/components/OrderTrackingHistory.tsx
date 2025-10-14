import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  CheckCircle,
  Clock,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react"

import type { SellerOrderStatus } from "@/lib/sellerStatusAndDateUtils/orderUtils"
import type { $Enums } from "@package/db"

import { getSellerOrderDisplayStatus } from "@/lib/sellerStatusAndDateUtils"
import { formatDateTimeConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type OrderStatus = $Enums.OrderStatus

type TrackingInfo = {
  orderId: string
  status: OrderStatus
  createdAt: string
  updatedAt: string
  confirmedAt?: string
  dispatchedAt?: string
  deliveredAt?: string
  arrivedAt?: string
  cancelledAt?: string
  cancelledAtStage?: string
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  whatsappLocationLink?: string
  myBidStatus?: string
}

type OrderTrackingHistoryProps = {
  tracking: TrackingInfo
}

type TrackingStep = {
  id: string
  title: string
  description: string
  status: "completed" | "current" | "pending" | "cancelled"
  timestamp?: string
  icon: React.ReactNode
}

export function OrderTrackingHistory({ tracking }: OrderTrackingHistoryProps) {
  const getTrackingSteps = (): TrackingStep[] => {
    const steps: TrackingStep[] = [
      {
        id: "order-placed",
        title: "Order Placed",
        description: "Order has been placed by buyer",
        status: "completed",
        timestamp: tracking.createdAt,
        icon: <Package className="size-4" />,
      },
      {
        id: "order-confirmed",
        title: "Order Confirmed",
        description: "Order has been confirmed",
        status: tracking.confirmedAt ? "completed" : "pending",
        timestamp: tracking.confirmedAt,
        icon: <CheckCircle className="size-4" />,
      },
      {
        id: "order-dispatched",
        title: "Order Dispatched",
        description: "Order has been dispatched for delivery",
        status: tracking.dispatchedAt ? "completed" : "pending",
        timestamp: tracking.dispatchedAt,
        icon: <Truck className="size-4" />,
      },
      {
        id: "order-arrived",
        title: "Order Reached",
        description: "Order has reached at destination",
        status: tracking.arrivedAt ? "completed" : "pending",
        timestamp: tracking.arrivedAt,
        icon: <MapPin className="size-4" />,
      },
      {
        id: "order-delivered",
        title: "Order Delivered",
        description: "Order has been delivered to buyer",
        status: tracking.deliveredAt ? "completed" : "pending",
        timestamp: tracking.deliveredAt,
        icon: <CheckCircle className="size-4" />,
      },
    ]

    // Handle cancelled orders
    if (tracking.status === "ORDER_CANCELLED") {
      return steps.map((step) => ({
        ...step,
        status:
          step.id === tracking.cancelledAtStage ? "cancelled" : step.status,
      }))
    }

    // Set current step based on status
    const currentStepMap: Record<OrderStatus, string> = {
      ORDER_PENDING: "order-confirmed",
      ORDER_CONFIRMED: "order-dispatched",
      ORDER_DISPATCHED: "order-arrived",
      ORDER_ARRIVED: "order-delivered",
      ORDER_DELIVERED: "order-delivered",
      ORDER_CANCELLED: "order-cancelled",
      ORDER_EXPIRED: "order-expired",
      ORDER_SCHEDULED: "order-scheduled",
    }

    const currentStepId = currentStepMap[tracking.status]

    // Determine step status based on order status and timestamps
    return steps.map((step) => {
      // If we have explicit timestamps, use them
      if (step.timestamp) {
        return { ...step, status: "completed" }
      }

      // Otherwise, determine status based on order status
      const stepOrder = [
        "order-placed",
        "order-confirmed",
        "order-dispatched",
        "order-arrived",
        "order-delivered",
      ]
      const currentStepIndex = stepOrder.indexOf(currentStepId)
      const stepIndex = stepOrder.indexOf(step.id)

      if (stepIndex < currentStepIndex) {
        return { ...step, status: "completed" }
      } else if (stepIndex === currentStepIndex) {
        return { ...step, status: "current" }
      } else {
        return { ...step, status: "pending" }
      }
    })
  }

  const steps = getTrackingSteps()

  // Local normalizers to satisfy SellerOrderDisplayInput without any casts
  const normalizeOrderStatus = (
    status: OrderStatus
  ): SellerOrderStatus | OrderStatus => status

  const normalizeBidStatus = (
    status?: string
  ):
    | "NO_BID"
    | "BID_SENT"
    | "BID_PENDING"
    | "BID_ACCEPTED"
    | "BID_REJECTED"
    | "BID_COUNTERED"
    | "BID_EXPIRED"
    | "BID_WITHDRAWN" => {
    switch (status) {
      case "BID_SENT":
      case "BID_PENDING":
      case "BID_ACCEPTED":
      case "BID_REJECTED":
      case "BID_COUNTERED":
      case "BID_EXPIRED":
      case "BID_WITHDRAWN":
        return status
      default:
        return "NO_BID"
    }
  }

  return (
    <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="mr-2 size-5" />
          Order Tracking History
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Order progress through key stages
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Current Status Display */}
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex flex-col items-center gap-2">
              {(() => {
                // Create order object for display status function
                const orderForStatus = {
                  id: tracking.orderId,
                  status: normalizeOrderStatus(tracking.status),
                  myBidStatus: normalizeBidStatus(tracking.myBidStatus),
                  bidsCount: 0, // Not needed for display status
                  bidExpiresAt: undefined,
                  expiresAt: undefined,
                  createdAt: tracking.createdAt,
                }

                const displayStatus =
                  getSellerOrderDisplayStatus(orderForStatus)

                return (
                  <Badge className={`shrink-0 ${displayStatus.className}`}>
                    {displayStatus.label}
                  </Badge>
                )
              })()}
              <p className="text-center text-sm text-muted-foreground">
                Last updated: {formatDateTimeConsistent(tracking.updatedAt)}
              </p>
            </div>

            {/* WhatsApp Location Tracking for Dispatched and Arrived Orders */}
            {(tracking.status === "ORDER_DISPATCHED" ||
              tracking.status === "ORDER_ARRIVED") && (
              <>
                {tracking.whatsappLocationLink ||
                tracking.status === "ORDER_ARRIVED" ? (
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
          {steps.map((step) => {
            const isDone = step.status === "completed"
            const isCancelled = step.status === "cancelled"

            return (
              <div key={step.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  {(() => {
                    let bgClass = "bg-gray-100"
                    if (isCancelled) {
                      bgClass = "bg-red-100"
                    } else if (isDone) {
                      bgClass = "bg-green-100"
                    }

                    let iconColor = "text-gray-600"
                    if (isCancelled) {
                      iconColor = "text-red-800"
                    } else if (isDone) {
                      iconColor = "text-green-800"
                    }

                    let iconElement = step.icon
                    if (step.status === "cancelled") {
                      iconElement = <XCircle className="size-4" />
                    }

                    return (
                      <div className={`rounded-full p-2 ${bgClass}`}>
                        <div className={`size-4 ${iconColor}`}>
                          {iconElement}
                        </div>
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
                            {step.title}
                            {isCancelled && " (Cancelled)"}
                          </h4>
                        )
                      })()}
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {isDone && step.timestamp ? (
                        <div>
                          <div className="text-sm font-medium">
                            {formatDateTimeConsistent(step.timestamp)}
                          </div>
                        </div>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-500">
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>{step.description}</p>
                    {/* Show driver information for dispatched orders only */}
                    {step.id === "order-dispatched" &&
                      tracking.dispatchedAt &&
                      (tracking.driverName ||
                        tracking.driverPhone ||
                        tracking.vehicleNumber) && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {tracking.driverName
                            ? `Driver: ${tracking.driverName}`
                            : ""}
                          {tracking.driverPhone
                            ? `${tracking.driverName ? " • " : ""}Phone: ${tracking.driverPhone}`
                            : ""}
                          {tracking.vehicleNumber
                            ? `${tracking.driverName || tracking.driverPhone ? " • " : ""}Vehicle: ${tracking.vehicleNumber}`
                            : ""}
                        </p>
                      )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
