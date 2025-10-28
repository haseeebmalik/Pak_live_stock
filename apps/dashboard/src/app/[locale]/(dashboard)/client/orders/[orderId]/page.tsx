"use client"

import { useEffect, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import type { ChickenWeightRange } from "@package/utils"

import { getEffectiveOrderStatus } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import {
  CancellationDetails,
  DeliveryDetailsCard,
  OrderCancellationSection,
  OrderDetailsHeader,
  OrderTrackingHistory,
  ProductDetailsCard,
  ReviewModal,
  SellerInfoCard,
  SimpleReportDialog,
  TransportDetailsCard,
} from "../../../_components/Client/Orders"
// Removed custom formatDate - using centralized time formatting

type TrackingSectionProps = ComponentProps<typeof OrderTrackingHistory>

function TrackingSection(props: TrackingSectionProps) {
  return (
    <div id="tracking">
      <OrderTrackingHistory {...props} />
    </div>
  )
}

// Report data type is now handled by the API

export default function OrderDetailsPage({
  params,
}: {
  params: { orderId: string }
}) {
  const router = useRouter()
  const { orderId } = params
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [openSimpleReport, setOpenSimpleReport] = useState(false)

  // Avoid hydration mismatch by deferring time-based checks to client
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Fetch order details from API
  const {
    data: orderDetails,
    isLoading: isOrderLoading,
    error: orderError,
  } = api.buyer.getOrderDetail.useQuery({ orderId })

  // Fetch order timeline from API
  const {
    data: timelineData,
    // isLoading: isTimelineLoading
  } = api.buyer.getOrderTimeline.useQuery({ orderId })

  // Check if review is allowed (within 7 days of delivery) - client-only
  const canReview = useMemo(() => {
    if (!mounted || !orderDetails) return false
    if (orderDetails.status !== "ORDER_DELIVERED" || orderDetails.hasReview)
      return false
    if (!orderDetails.deliveredAt) return false
    const deliveredDate = new Date(orderDetails.deliveredAt)
    const now = new Date()
    const daysDiff =
      (now.getTime() - deliveredDate.getTime()) / (1000 * 60 * 60 * 24)
    return daysDiff <= 7
  }, [mounted, orderDetails])

  // Use active bids count from API
  const activeBidsCount = orderDetails?.activeBidsCount ?? 0

  // Show loading state
  if (isOrderLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-b-2 border-gray-900" />
        </div>
      </div>
    )
  }

  // Show error state
  if (orderError || !orderDetails) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">Order not found</h1>
            </div>
            <p className="text-muted-foreground">
              {orderError?.message || "The requested order does not exist."}
            </p>
          </div>
        </div>
      </div>
    )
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

  // Build tracking info from API data
  const trackingInfo = {
    orderId: orderDetails.id,
    status: getEffectiveOrderStatus(
      orderDetails.status,
      orderDetails.expiresAt,
      {
        isRecurringOrder: orderDetails.isRecurringOrder,
        autoConfirmAtIso: orderDetails.autoConfirmAt,
      }
    ),
    isRecurringOrder: orderDetails.isRecurringOrder,
    driverName: orderDetails.driverName,
    driverPhone: orderDetails.driverPhone,
    vehicleNumber: orderDetails.vehicleNumber,
    timeline: {
      placedAt: orderDetails.createdAt,
      // For scheduled orders, surface delivery date + time slot info
      scheduledFor:
        orderDetails.status === "ORDER_SCHEDULED"
          ? orderDetails.deliveryDate
          : undefined,
      scheduledWindow:
        orderDetails.status === "ORDER_SCHEDULED"
          ? `${orderDetails.deliveryTimeSlot.startTime}–${orderDetails.deliveryTimeSlot.endTime} ${orderDetails.deliveryTimeSlot.timezone}`
          : undefined,
      // For independent orders, mark explicit pending time
      pendingAt: !orderDetails.isRecurringOrder
        ? orderDetails.createdAt
        : undefined,
      confirmedAt: timelineData?.timeline.confirmedAt,
      dispatchedAt: timelineData?.timeline.dispatchedAt,
      arrivedAt: timelineData?.timeline.arrivedAt,
      deliveredAt:
        timelineData?.timeline.deliveredAt || orderDetails.deliveredAt,
      cancelledAt: timelineData?.timeline.cancelledAt,
    },
    cancellationReason: orderDetails.cancellationReason,
    cancelledBy: orderDetails.cancelledBy,
    cancelledAtStage: orderDetails.cancelledAtStage,
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      <OrderDetailsHeader
        activeBidsCount={activeBidsCount}
        canReview={canReview}
        createdAt={orderDetails.createdAt}
        orderId={orderDetails.id}
        status={getEffectiveOrderStatus(
          orderDetails.status,
          orderDetails.expiresAt,
          {
            isRecurringOrder: orderDetails.isRecurringOrder,
            autoConfirmAtIso: orderDetails.autoConfirmAt,
          }
        )}
        onOpenSimpleReport={() => setOpenSimpleReport(true)}
        onShowReviewModal={() => setShowReviewModal(true)}
      />

      <div className="grid grid-cols-1 gap-6">
        {/* Order Information */}
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
          <ProductDetailsCard
            eggCategory={orderDetails.eggCategory}
            eggSize={orderDetails.eggSize}
            expiresAt={orderDetails.expiresAt}
            pricePerUnit={orderDetails.pricePerUnit}
            productType={orderDetails.productType}
            quantity={orderDetails.quantity}
            status={orderDetails.status}
            subtype={orderDetails.productSubType}
            totalAmount={orderDetails.totalAmount}
            weightRangeInKgPerUnit={
              orderDetails.weightRangeInKgPerUnit as
                | ChickenWeightRange
                | undefined
            }
          />
          <DeliveryDetailsCard
            deliveryDate={orderDetails.deliveryDate}
            deliveryLocation={orderDetails.deliveryLocation}
            deliveryTimeSlot={orderDetails.deliveryTimeSlot}
          />
        </div>

        {/* Seller Information - Show when order is confirmed and beyond */}
        {orderDetails.sellerInfo &&
          [
            "ORDER_CONFIRMED",
            "ORDER_DISPATCHED",
            "ORDER_ARRIVED",
            "ORDER_DELIVERED",
          ].includes(orderDetails.status) && (
            <SellerInfoCard sellerInfo={orderDetails.sellerInfo} />
          )}
      </div>

      {/* Transport/Tracking details surfaced automatically when dispatched or arrived */}
      {(orderDetails.status === "ORDER_DISPATCHED" ||
        orderDetails.status === "ORDER_ARRIVED") && (
        <TransportDetailsCard
          driverName={orderDetails.driverName}
          driverPhone={orderDetails.driverPhone}
          vehicleNumber={orderDetails.vehicleNumber}
        />
      )}

      {/* Order Tracking History section remains on page without a separate button */}
      <TrackingSection tracking={trackingInfo} />

      {/* Cancellation section always at the end; button disabled unless PENDING */}
      <OrderCancellationSection
        expiresAt={orderDetails.expiresAt}
        orderId={orderDetails.id}
        status={orderDetails.status}
        onCancel={handleCancelOrder}
      />

      {orderDetails.status === "ORDER_CANCELLED" && (
        <CancellationDetails
          cancellationReason={orderDetails.cancellationReason}
          cancelledAt={trackingInfo.timeline.cancelledAt}
          cancelledAtStage={orderDetails.cancelledAtStage}
          cancelledBy={orderDetails.cancelledBy}
          onContactSupport={() => router.push("/support")}
          onPlaceNewOrder={() => router.push("/client/orders/new")}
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

      {/* Simple Report Dialog */}
      <SimpleReportDialog
        open={openSimpleReport}
        orderId={orderDetails.id}
        onOpenChange={setOpenSimpleReport}
        onSuccess={() => {
          // Report submitted successfully
        }}
      />
    </div>
  )
}
