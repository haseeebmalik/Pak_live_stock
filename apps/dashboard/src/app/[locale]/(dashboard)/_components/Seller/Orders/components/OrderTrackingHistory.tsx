/* eslint-disable react/jsx-sort-props, no-nested-ternary */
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
import { useTranslation } from "react-i18next"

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
  buyerOnWayAt?: string
  buyerArrivedAt?: string
  cancelledAt?: string
  cancelledAtStage?: string
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  buyerPhone?: string
  myOfferStatus?: string
  hasOwnVehicle?: boolean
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
  const { t } = useTranslation("orderDetail")

  const getTrackingSteps = (): TrackingStep[] => {
    // Use hasOwnVehicle to show steps that match who is providing transport.
    // When true: buyer is providing transport → show Buyer On Way, Buyer Arrived.
    // When false: seller is providing transport → show Dispatched, Reached.
    // When undefined (e.g. legacy data): infer from status/timestamps.
    const isBuyerTransport =
      tracking.hasOwnVehicle === true
        ? true
        : tracking.hasOwnVehicle === false
          ? false
          : tracking.status === "BUYER_ON_WAY" ||
            tracking.status === "BUYER_ARRIVED" ||
            tracking.buyerOnWayAt !== undefined ||
            tracking.buyerArrivedAt !== undefined

    const steps: TrackingStep[] = [
      {
        id: "order-placed",
        title: t("seller.trackingSteps.created"),
        description: t("seller.trackingSteps.createdDescription"),
        status: "completed",
        timestamp: tracking.createdAt,
        icon: <Package className="size-4" />,
      },
      {
        id: "order-confirmed",
        title: t("seller.trackingSteps.confirmed"),
        description: t("seller.trackingSteps.confirmedDescription"),
        status: tracking.confirmedAt ? "completed" : "pending",
        timestamp: tracking.confirmedAt,
        icon: <CheckCircle className="size-4" />,
      },
      ...(isBuyerTransport
        ? [
            {
              id: "buyer-on-way",
              title: t("seller.trackingSteps.buyerOnWay"),
              description: t("seller.trackingSteps.buyerOnWayDescription"),
              status: (tracking.buyerOnWayAt ? "completed" : "pending") as
                | "completed"
                | "pending",
              timestamp: tracking.buyerOnWayAt,
              icon: <Truck className="size-4" />,
            },
            {
              id: "buyer-arrived",
              title: t("seller.trackingSteps.buyerArrived"),
              description: t("seller.trackingSteps.buyerArrivedDescription"),
              status: (tracking.buyerArrivedAt ? "completed" : "pending") as
                | "completed"
                | "pending",
              timestamp: tracking.buyerArrivedAt,
              icon: <MapPin className="size-4" />,
            },
          ]
        : [
            {
              id: "order-dispatched",
              title: t("seller.trackingSteps.dispatched"),
              description: t("seller.trackingSteps.dispatchedDescription"),
              status: (tracking.dispatchedAt ? "completed" : "pending") as
                | "completed"
                | "pending",
              timestamp: tracking.dispatchedAt,
              icon: <Truck className="size-4" />,
            },
            {
              id: "order-arrived",
              title: t("seller.trackingSteps.reached"),
              description: t("seller.trackingSteps.reachedDescription"),
              status: (tracking.arrivedAt ? "completed" : "pending") as
                | "completed"
                | "pending",
              timestamp: tracking.arrivedAt,
              icon: <MapPin className="size-4" />,
            },
          ]),
      {
        id: "order-delivered",
        title: t("seller.trackingSteps.delivered"),
        description: t("seller.trackingSteps.deliveredDescription"),
        status: (tracking.deliveredAt ? "completed" : "pending") as
          | "completed"
          | "pending",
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

    // Set current step based on status (use same isBuyerTransport as step list)
    const currentStepMap: Record<OrderStatus, string> = {
      ORDER_PENDING: "order-confirmed",
      ORDER_CONFIRMED: isBuyerTransport ? "buyer-on-way" : "order-dispatched",
      ORDER_DISPATCHED: "order-arrived",
      ORDER_ARRIVED: "order-delivered",
      BUYER_ON_WAY: "buyer-arrived",
      BUYER_ARRIVED: "order-delivered",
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
      const stepOrder = isBuyerTransport
        ? [
            "order-placed",
            "order-confirmed",
            "buyer-on-way",
            "buyer-arrived",
            "order-delivered",
          ]
        : [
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

  const normalizeOfferStatus = (
    status?: string
  ):
    | "NO_OFFER"
    | "OFFER_SENT"
    | "OFFER_PENDING"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "OFFER_COUNTERED"
    | "OFFER_EXPIRED"
    | "OFFER_WITHDRAWN" => {
    switch (status) {
      case "OFFER_SENT":
      case "OFFER_PENDING":
      case "OFFER_ACCEPTED":
      case "OFFER_REJECTED":
      case "OFFER_COUNTERED":
      case "OFFER_EXPIRED":
      case "OFFER_WITHDRAWN":
        return status
      default:
        return "NO_OFFER"
    }
  }

  return (
    <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="mr-2 size-5" />
          {t("tracking.title")}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t("tracking.description")}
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
                  myOfferStatus: normalizeOfferStatus(tracking.myOfferStatus),
                  offersCount: 0, // Not needed for display status
                  offerExpiresAt: undefined,
                  expiresAt: undefined,
                  createdAt: tracking.createdAt,
                }

                const displayStatus =
                  getSellerOrderDisplayStatus(orderForStatus)

                return (
                  <Badge className={`shrink-0 ${displayStatus.className}`}>
                    {t(`tracking.statuses.${displayStatus.labelKey}`, {
                      defaultValue: displayStatus.label,
                    })}
                  </Badge>
                )
              })()}
              <p className="text-center text-sm text-muted-foreground">
                {t("seller.trackingSteps.lastUpdated", {
                  date: formatDateTimeConsistent(tracking.updatedAt),
                })}
              </p>
            </div>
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
                            {isCancelled &&
                              t("seller.trackingSteps.cancelledSuffix")}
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
                          {t("seller.trackingSteps.pending")}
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
                            ? `${t("seller.trackingSteps.driver")}: ${tracking.driverName}`
                            : ""}
                          {tracking.driverPhone
                            ? `${tracking.driverName ? " • " : ""}${t("seller.trackingSteps.phone")}: ${tracking.driverPhone}`
                            : ""}
                          {tracking.vehicleNumber
                            ? `${tracking.driverName || tracking.driverPhone ? " • " : ""}${t("seller.trackingSteps.vehicle")}: ${tracking.vehicleNumber}`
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
