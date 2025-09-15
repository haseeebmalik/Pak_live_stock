"use client"

import { useState } from "react"
import type { ComponentProps, ReactNode } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import {
  ArrowLeft,
  MapPin,
  MessageSquare,
  Package,
  Star,
  X,
} from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { useLocale } from "@/hooks/useLocale"

import { CancellationDetails } from "./components/CancellationDetails"
import { OrderStatusCard } from "./components/OrderStatusCard"
import { OrderTimelineCard } from "./components/OrderTimelineCard"
import { ReviewModal } from "./components/ReviewModal"
import { OrderTrackingHistory } from "../../../_components/Client/OrderManagement/OrderTrackingHistory"

type OrderStatus = $Enums.OrderStatus

type OrderDetails = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  totalAmount: string
  status: OrderStatus
  deliveryDate?: string
  deliveryAddress: string
  createdAt: string
  specialRequirements?: string
  offersCount?: number
  negotiationsCount?: number
  bidsCount?: number
  hasBids?: boolean
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus
  whatsappLocationLink?: string
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  deliveredAt?: string
  hasReview?: boolean
}

// Mock order details (in real app, this would be fetched based on orderId)
const getOrderDetails = (orderId: string): OrderDetails => {
  // Return different order details based on orderId for testing
  switch (orderId) {
    case "ORD-1018":
      return {
        id: orderId,
        productType: "EGG",
        subtype: "FRESH",
        quantity: "500 dozen",
        totalAmount: "PKR 275,000",
        status: "CANCELLED",
        deliveryDate: "2025-09-15",
        deliveryAddress: "123 Main Street, Lahore, Punjab, Pakistan",
        createdAt: "2025-09-08T10:00:00Z",
        specialRequirements: "Fresh eggs, grade A quality required.",
        cancellationReason:
          "Seller was unable to fulfill the order due to supply chain issues. The farm experienced unexpected production delays and could not meet the required quantity and quality standards within the specified timeframe.",
        cancelledBy: "SELLER",
        cancelledAtStage: "CONFIRMED",
      }
    case "ORD-1021":
      return {
        id: orderId,
        productType: "CHICKEN",
        subtype: "BROILER",
        quantity: "600 kg",
        totalAmount: "PKR 324,000",
        status: "DISPATCHED",
        deliveryDate: "2025-09-13",
        deliveryAddress: "456 Business Ave, Karachi, Sindh, Pakistan",
        createdAt: "2025-09-07T09:00:00Z",
        specialRequirements:
          "Fresh chickens, weight range 1.5-2.5 kg each. Halal certification required.",
        whatsappLocationLink: "https://wa.me/923001234567",
        driverName: "Ahmad Ali",
        driverPhone: "+92-300-1234567",
        vehicleNumber: "LEA-1234",
      }
    case "ORD-1019":
      return {
        id: orderId,
        productType: "CHICKEN",
        subtype: "BROILER",
        quantity: "800 kg",
        totalAmount: "PKR 432,000",
        status: "DELIVERED",
        deliveryDate: "2025-09-10",
        deliveryAddress: "789 Market St, Islamabad, Pakistan",
        createdAt: "2025-09-05T08:00:00Z",
        specialRequirements: "Fresh chickens, weight range 1.5-2.5 kg each.",
        deliveredAt: "2025-09-12T15:30:00Z",
        hasReview: false,
      }
    default:
      return {
        id: orderId,
        productType: "CHICKEN",
        subtype: "BROILER",
        quantity: "1,200 kg",
        totalAmount: "PKR 648,000",
        status: "PENDING",
        deliveryDate: "2025-09-12",
        deliveryAddress: "123 Main Street, Lahore, Punjab, Pakistan",
        createdAt: "2025-09-08T10:00:00Z",
        specialRequirements:
          "Fresh chickens, weight range 1.5-2.5 kg each. Halal certification required.",
        bidsCount: 4,
        hasBids: true,
      }
  }
}

type RightSidebarProps = {
  status: OrderStatus
  bidsCount?: number
  createdAt: string
  showBids: boolean
  formatDate: (iso?: string) => string
}

function RightSidebar({
  status,
  bidsCount,
  createdAt,
  showBids,
  formatDate,
}: RightSidebarProps) {
  return (
    <div className="space-y-6">
      <OrderStatusCard bidsCount={bidsCount} status={status} />
      <OrderTimelineCard
        bidsCount={bidsCount}
        createdAt={createdAt}
        formatDate={formatDate}
        showBids={showBids}
      />
    </div>
  )
}

type TrackingSectionProps = ComponentProps<typeof OrderTrackingHistory>

function TrackingSection(props: TrackingSectionProps) {
  return (
    <div id="tracking">
      <OrderTrackingHistory {...props} />
    </div>
  )
}

type DetailItemProps = {
  label: string
  value: ReactNode
  valueClassName?: string
}

function DetailItem({ label, value, valueClassName }: DetailItemProps) {
  return (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={valueClassName ?? "font-semibold"}>{value}</p>
    </>
  )
}

export default function OrderDetailsPage({
  params,
}: {
  params: { orderId: string }
}) {
  const router = useRouter()
  const { locale } = useLocale()
  const { orderId } = params
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")

  // In real app, fetch order details based on orderId
  const orderDetails = getOrderDetails(orderId)

  // Check if review is allowed (within 7 days of delivery)
  const canReview = () => {
    if (orderDetails.status !== "DELIVERED" || orderDetails.hasReview)
      return false
    if (!orderDetails.deliveredAt) return false

    const deliveredDate = new Date(orderDetails.deliveredAt)
    const now = new Date()
    const daysDiff =
      (now.getTime() - deliveredDate.getTime()) / (1000 * 60 * 60 * 24)

    return daysDiff <= 7
  }

  const handleSubmitReview = () => {
    setShowReviewModal(false)
    setRating(0)
    setComment("")
  }

  const handleCancelOrder = (orderId: string, reason: string) => {
    // For now, simulate the cancellation by updating the order status
    // In a real app, this would make an API call to update the order status to CANCELLED
    // and create an OrderCancellation record

    // Show success message with reason
    alert(
      `Order ${orderId} has been cancelled successfully!\nReason: ${reason}`
    )

    // In a real app, you would:
    // 1. Call the cancel order API with the reason
    // 2. Update the order status to CANCELLED
    // 3. Create an OrderCancellation record with:
    //    - cancelledBy: current user ID
    //    - reasonCategory: "BUYER_REQUEST"
    //    - reason: the selected reason from the modal
    //    - isAutomatic: false
    // 4. Refresh the page or update the UI state
  }

  // Deterministic date formatting helpers to avoid hydration mismatches
  const formatDate = (iso?: string) => {
    if (!iso) return "Not specified"
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        day: "2-digit",
      }).format(new Date(iso))
    } catch {
      return iso
    }
  }

  // Create tracking info for the OrderTrackingHistory component
  const trackingInfo = {
    orderId: orderDetails.id,
    status: orderDetails.status,
    whatsappLocationLink: orderDetails.whatsappLocationLink,
    driverName: orderDetails.driverName,
    driverPhone: orderDetails.driverPhone,
    vehicleNumber: orderDetails.vehicleNumber,
    timeline: {
      placedAt: orderDetails.createdAt,
      confirmedAt:
        orderDetails.status === "CONFIRMED" ||
        orderDetails.status === "DISPATCHED" ||
        orderDetails.status === "DELIVERED"
          ? "2025-09-09T12:30:00Z"
          : undefined,
      dispatchedAt:
        orderDetails.status === "DISPATCHED" ||
        orderDetails.status === "DELIVERED"
          ? "2025-09-10T08:30:00Z"
          : undefined,
      deliveredAt:
        orderDetails.status === "DELIVERED"
          ? "2025-09-12T15:30:00Z"
          : undefined,
      cancelledAt:
        orderDetails.status === "CANCELLED"
          ? "2025-09-11T10:00:00Z"
          : undefined,
    },
    cancellationReason: orderDetails.cancellationReason,
    cancelledBy: orderDetails.cancelledBy,
    cancelledAtStage: orderDetails.cancelledAtStage,
  }

  // Get status styling
  const getStatusBadge = (status: OrderStatus) => {
    const styles: Record<string, string> = {
      PENDING: "bg-gray-100 text-gray-800",
      EXPIRED: "bg-orange-100 text-orange-800",
      CONFIRMED: "bg-green-100 text-green-800",
      DISPATCHED: "bg-indigo-100 text-indigo-800",
      ARRIVED: "bg-purple-100 text-purple-800",
      DELIVERED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
      REVIEWED: "bg-green-100 text-green-800",
    }
    return styles[status] || styles.PENDING
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <div className="flex-1">
          {/* flattened inner structure slightly to reduce depth */}
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{orderDetails.id}</h1>
            <Badge className={getStatusBadge(orderDetails.status)}>
              {orderDetails.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Order placed on {formatDate(orderDetails.createdAt)}
          </p>
        </div>
      </div>

      {/* Quick Actions - Only show non-view-details buttons */}
      <div className="flex gap-2">
        {orderDetails.status === "PENDING" &&
          orderDetails.bidsCount &&
          orderDetails.bidsCount > 0 && (
            <Button
              onClick={() =>
                router.push(`/${locale}/client/orders/${orderId}/negotiate`)
              }
            >
              <MessageSquare className="mr-2 size-4" />
              Review {orderDetails.bidsCount} Bid
              {orderDetails.bidsCount > 1 ? "s" : ""}
            </Button>
          )}

        {orderDetails.status === "PENDING" && (
          <Button
            variant="destructive"
            onClick={() => handleCancelOrder(orderId, "Direct cancellation")}
          >
            <X className="mr-2 size-4" />
            Cancel Order
          </Button>
        )}

        {(orderDetails.status === "CONFIRMED" ||
          orderDetails.status === "DISPATCHED") && (
          <Button
            variant="outline"
            onClick={() => (window.location.hash = "#tracking")}
          >
            <Package className="mr-2 size-4" />
            Track Order
          </Button>
        )}

        {orderDetails.status === "DELIVERED" && (
          <>
            <Button
              variant="outline"
              onClick={() => (window.location.hash = "#tracking")}
            >
              <Package className="mr-2 size-4" />
              View Delivery Details
            </Button>
            {canReview() && (
              <Button onClick={() => setShowReviewModal(true)}>
                <Star className="mr-2 size-4" />
                Write Review
              </Button>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Order Information */}
        <div className="space-y-6 lg:col-span-2">
          {/* Product Details */}
          <Card>
            <CardHeader>
              <CardTitle>Product Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Flattened: removed extra wrapper divs around each pair */}
              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  label="Product Type"
                  value={orderDetails.productType}
                />
                <DetailItem label="Subtype" value={orderDetails.subtype} />
                <DetailItem label="Quantity" value={orderDetails.quantity} />
                <DetailItem
                  label="Total Amount"
                  value={orderDetails.totalAmount}
                  valueClassName="font-semibold text-lg"
                />
              </div>

              {orderDetails.specialRequirements && (
                <>
                  <Separator />
                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">
                      Special Requirements
                    </p>
                    <p className="text-sm">
                      {orderDetails.specialRequirements}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Delivery Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="mr-2 size-5" />
                Delivery Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Flattened pairs to reduce nesting depth */}
              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  label="Delivery Date"
                  value={
                    orderDetails.deliveryDate
                      ? formatDate(orderDetails.deliveryDate)
                      : "Not specified"
                  }
                />
                <DetailItem
                  label="Delivery Address"
                  value={orderDetails.deliveryAddress}
                  valueClassName="font-medium"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Status & Actions */}
        <RightSidebar
          bidsCount={orderDetails.bidsCount}
          createdAt={orderDetails.createdAt}
          formatDate={formatDate}
          showBids={orderDetails.status === "PENDING"}
          status={orderDetails.status}
        />
      </div>

      {/* Order Tracking History */}
      <TrackingSection tracking={trackingInfo} />

      {orderDetails.status === "CANCELLED" && (
        <CancellationDetails
          cancellationReason={orderDetails.cancellationReason}
          cancelledAt={trackingInfo.timeline.cancelledAt}
          cancelledAtStage={orderDetails.cancelledAtStage}
          cancelledBy={orderDetails.cancelledBy}
          formatDate={formatDate}
          onContactSupport={() => router.push("/support")}
          onPlaceNewOrder={() => router.push("/orders/new")}
        />
      )}

      <ReviewModal
        comment={comment}
        open={showReviewModal}
        rating={rating}
        onClose={() => setShowReviewModal(false)}
        onSetComment={setComment}
        onSetRating={setRating}
        onSubmit={handleSubmitReview}
      />
    </div>
  )
}
