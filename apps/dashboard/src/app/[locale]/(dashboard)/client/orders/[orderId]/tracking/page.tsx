"use client"

import type { ComponentType } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { ArrowLeft, CheckCircle, Clock, Truck } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

type OrderStatus = $Enums.OrderStatus

type OrderTimeline = {
  placedAt: string
  confirmedAt?: string
  dispatchedAt?: string
  deliveredAt?: string
}

type OrderTrackingInfo = {
  orderId: string
  status: OrderStatus
  whatsappLocationLink?: string // If driver shared live location link/chat
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  timeline: OrderTimeline
}

// Mock tracking info following simplified model
const mockTracking: OrderTrackingInfo = {
  orderId: "ORD-1023",
  status: "DISPATCHED",
  whatsappLocationLink: "https://wa.me/923001234567",
  driverName: "Ahmed Ali",
  driverPhone: "+92-300-1234567",
  vehicleNumber: "LEA-1234",
  timeline: {
    placedAt: "2025-09-09T10:00:00Z",
    confirmedAt: "2025-09-09T12:30:00Z",
    dispatchedAt: "2025-09-10T08:30:00Z",
    deliveredAt: undefined,
  },
}

export default function OrderTrackingPage({
  params,
}: {
  params: { orderId: string }
}) {
  const router = useRouter()
  const { orderId } = params

  // In real app, fetch by orderId
  const tracking = mockTracking
  const currentStatus: OrderStatus = tracking.status
  const whatsappLink = tracking.whatsappLocationLink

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
        icon: Clock,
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

  return (
    <div className="container mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back to Order
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Track Order {orderId}</h1>
          <p className="text-muted-foreground">Order status timeline</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Current Status */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <StatusIcon className="mr-2 size-5" />
                Current Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <Badge
                  className={`${currentStatusInfo.color} mb-2 px-4 py-2 text-base`}
                >
                  {currentStatus.replace("_", " ")}
                </Badge>
                <p className="text-sm text-muted-foreground">
                  {currentStatusInfo.description}
                </p>
              </div>

              {currentStatus === "DISPATCHED" && whatsappLink && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <a
                      href={whatsappLink}
                      rel="noreferrer noopener"
                      target="_blank"
                    >
                      <Button className="w-full" variant="outline">
                        Open WhatsApp Live Location
                      </Button>
                    </a>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Estimated Delivery */}
          {currentStatus !== "DELIVERED" && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Estimated Delivery</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-2xl font-bold">Today</p>
                  <p className="text-lg">3:00 PM - 5:00 PM</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Based on current progress
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Tracking Timeline */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Tracking History</CardTitle>
              <p className="text-sm text-muted-foreground">
                Order progress through key stages
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {(
                  [
                    {
                      key: "PENDING",
                      label: "Order Placed",
                      time: tracking.timeline.placedAt,
                    },
                    {
                      key: "CONFIRMED",
                      label: "Order Confirmed",
                      time: tracking.timeline.confirmedAt,
                    },
                    {
                      key: "DISPATCHED",
                      label: "Order Dispatched",
                      time: tracking.timeline.dispatchedAt,
                    },
                    {
                      key: "DELIVERED",
                      label: "Order Delivered",
                      time: tracking.timeline.deliveredAt,
                    },
                  ] as Array<{ key: OrderStatus; label: string; time?: string }>
                ).map((stage) => {
                  const info = getStatusInfo(stage.key)
                  const Icon = info.icon
                  const isDone = Boolean(stage.time)
                  return (
                    <div key={stage.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`rounded-full p-2 ${isDone ? "bg-green-500" : "bg-gray-300"}`}
                        >
                          <Icon
                            className={`size-4 ${isDone ? "text-white" : "text-gray-600"}`}
                          />
                        </div>
                        <div className="mt-2 h-8 w-px bg-gray-300" />
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <h4
                              className={`font-semibold ${isDone ? "text-green-600" : ""}`}
                            >
                              {stage.label}
                            </h4>
                            {/* Driver details are not shown on buyer page */}
                          </div>
                          <div className="text-right text-sm text-muted-foreground">
                            {isDone ? (
                              <>
                                <p>{formatDate(stage.time)}</p>
                                <p>{formatTime(stage.time)}</p>
                              </>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-800">
                                Pending
                              </Badge>
                            )}
                          </div>
                        </div>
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
                          <p className="text-sm">
                            Order delivered successfully.
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Contact Support */}
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="mb-2 font-semibold">Need Help?</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Contact our support team if you have any questions about your
              delivery
            </p>
            <div className="flex justify-center gap-2">
              <Button size="sm" variant="outline">
                Call Support: +92-300-SUPPORT
              </Button>
              <Button size="sm" variant="outline">
                Live Chat
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
