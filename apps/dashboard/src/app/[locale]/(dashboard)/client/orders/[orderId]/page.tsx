"use client"

import { useEffect, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"
import type { ChickenWeightRange } from "@package/utils"

import { getEffectiveOrderStatus } from "@/lib/buyerStatusAndDateUtils"
import {
  getActivitiesForOrder,
  getBidsForOrder,
  getOrderById,
} from "@/lib/mock/orders"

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

type ReportData = {
  id: string
  orderId: string
  reportedById: string
  reason: string
  status: $Enums.ReportStatus
  createdAt: string
}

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
  const [reports, setReports] = useState<ReportData[]>([])

  // Avoid hydration mismatch by deferring time-based checks to client
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Fetch order details from centralized mock
  const orderDetails = getOrderById(orderId)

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

  // Derive active bids count based on real-time created/expires and status
  // Defer calculation to client-side to avoid hydration mismatch
  const activeBidsCount = useMemo(() => {
    if (!mounted || !orderDetails) return 0
    try {
      const bids = getBidsForOrder(orderId)
      const now = Date.now()

      // Also check if the order itself has expired
      const orderExpired = orderDetails.expiresAt
        ? new Date(orderDetails.expiresAt).getTime() <= now
        : false

      if (orderExpired) return 0

      return bids.filter((b) => {
        const isPending = b.status === "BID_PENDING"
        const created = new Date(b.createdAt).getTime()
        const expires = new Date(b.expiresAt).getTime()
        const hasValidWindow = created < expires && now < expires
        return isPending && hasValidWindow
      }).length
    } catch {
      return 0
    }
  }, [mounted, orderId, orderDetails])

  if (!orderDetails) {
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
              The requested order does not exist in mock data.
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

  // Build tracking info from centralized activities and order details
  const activities = getActivitiesForOrder(orderDetails.id)
  const findAt = (type: $Enums.ActivityType) =>
    activities.find((a) => a.activityType === type)?.createdAt
  const trackingInfo = {
    orderId: orderDetails.id,
    status: getEffectiveOrderStatus(
      orderDetails.status,
      orderDetails.expiresAt,
      {
        isRecurringOrder: orderDetails.isRecurringOrder,
        autoConfirmAtIso: (() => {
          const v = (orderDetails as { autoConfirmAt?: string | Date })
            .autoConfirmAt
          if (!v) return undefined
          return typeof v === "string" ? v : v.toISOString()
        })(),
      }
    ),
    isRecurringOrder: orderDetails.isRecurringOrder,
    whatsappLocationLink: orderDetails.whatsappLocationLink,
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
          ? "08:00–10:00 PKT"
          : undefined,
      // For independent orders, mark explicit pending time (use createdAt as proxy in mock)
      pendingAt: !orderDetails.isRecurringOrder
        ? orderDetails.createdAt
        : undefined,
      confirmedAt: findAt("ORDER_CONFIRMED"),
      dispatchedAt: findAt("ORDER_DISPATCHED"),
      arrivedAt: findAt("ORDER_ARRIVED"),
      deliveredAt: findAt("ORDER_DELIVERED"),
      cancelledAt: findAt("ORDER_CANCELLED"),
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
            autoConfirmAtIso: (() => {
              const v = (orderDetails as { autoConfirmAt?: string | Date })
                .autoConfirmAt
              if (!v) return undefined
              return typeof v === "string" ? v : v.toISOString()
            })(),
          }
        )}
        onOpenSimpleReport={() => setOpenSimpleReport(true)}
        onShowReviewModal={() => setShowReviewModal(true)}
      />

      <div className="grid grid-cols-1 gap-6">
        {/* Order Information */}
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
          <ProductDetailsCard
            eggSize={orderDetails.eggSize}
            eggSubtype={(orderDetails as { eggSubtype?: string }).eggSubtype}
            expiresAt={orderDetails.expiresAt}
            pricePerUnit={orderDetails.pricePerUnit}
            productType={orderDetails.productType}
            quantity={orderDetails.quantity}
            status={orderDetails.status}
            subtype={orderDetails.subtype}
            totalAmount={orderDetails.totalAmount}
            eggCategory={
              (orderDetails as { eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS" })
                .eggCategory
            }
            weightRangeInKgPerUnit={
              orderDetails.weightRangeInKgPerUnit as
                | ChickenWeightRange
                | undefined
            }
          />
          <DeliveryDetailsCard
            deliveryDate={
              orderDetails.deliveryDate ?? new Date().toISOString().slice(0, 10)
            }
            deliveryLocation={{
              fullAddress: orderDetails.deliveryLocation,
              googleMapsUrl: orderDetails.whatsappLocationLink ?? "",
              coordinates: { lat: 0, lng: 0 },
            }}
            deliveryTimeSlot={
              orderDetails.deliveryTimeSlot ?? {
                startTime: "08:00",
                endTime: "10:00",
                timezone: "PKT",
              }
            }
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

      {/* Removed buyer-side report identification list */}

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
        onSubmit={({ category, additionalInfo }) => {
          const newReport: ReportData = {
            id: `REP-${orderDetails.id}-${reports.length + 1}`,
            orderId: orderDetails.id,
            reportedById: "CURRENT_USER",
            reason: additionalInfo
              ? `${category}: ${additionalInfo}`
              : `${category}`,
            status: "OPEN" as $Enums.ReportStatus,
            createdAt: new Date().toISOString(),
          }
          setReports((prev) => [newReport, ...prev])
        }}
      />
    </div>
  )
}
