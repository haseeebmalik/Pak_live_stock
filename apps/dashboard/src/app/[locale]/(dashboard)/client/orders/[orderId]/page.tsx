"use client"

import { useEffect, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import { Button } from "@package/ui/button"
import { useToast } from "@package/ui/toast"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import type { ChickenWeightRange } from "@package/utils"

import { ClearPendingAction } from "@/components/ClearPendingAction/ClearPendingAction"
import { useAuth } from "@/hooks/useAuth"
import { getEffectiveOrderStatus } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import {
  // CancellationDetails,
  BuyerArrivedCard,
  DeliveryDetailsCard,
  OrderCancellationSection,
  OrderDetailsHeader,
  OrderTrackingHistory,
  ProductDetailsCard,
  ReviewModal,
  SellerInfoCard,
  SimpleReportDialog,
  StartRideCard,
  StartRideModal,
  TransportCodeDisplay,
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
  const { user } = useAuth()
  const { toast } = useToast()
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [openSimpleReport, setOpenSimpleReport] = useState(false)
  const [showStartRideModal, setShowStartRideModal] = useState(false)

  // Avoid hydration mismatch by deferring time-based checks to client
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Get TRPC utils for query invalidation
  const utils = api.useUtils()

  // Fetch order details from API (includes timeline data)
  const {
    data: orderDetails,
    isLoading: isOrderLoading,
    error: orderError,
  } = api.buyer.getOrderDetail.useQuery({ orderId })

  // Create review mutation
  const createReviewMutation = api.buyer.createReview.useMutation({
    onSuccess: async () => {
      toast({
        variant: "success",
        title: "Review submitted successfully",
        description: "Thank you for your feedback!",
      })

      // Invalidate and refetch order details to update hasReview status
      await Promise.all([
        utils.buyer.getOrderDetail.invalidate({ orderId }),
        utils.buyer.getRecentOrders.invalidate(),
        utils.buyer.getAllOrders.invalidate(),
      ])

      // Close modal and reset form
      setShowReviewModal(false)
      setRating(0)
      setComment("")
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to submit review",
        description: error.message || "An error occurred. Please try again.",
      })
    },
  })

  // Normalize phone numbers for comparison
  const normalizePhone = (phone: string | undefined | null): string => {
    if (!phone) return ""
    return phone.replace(/\D/g, "")
  }

  // Normalize names for comparison
  const normalizeName = (name: string | undefined | null): string => {
    if (!name) return ""
    return name.trim().toLowerCase()
  }

  // Determine if the driver is the buyer themselves
  const isBuyerDriver =
    user &&
    orderDetails?.driverName &&
    orderDetails.driverPhone &&
    normalizeName(user.name) === normalizeName(orderDetails.driverName) &&
    normalizePhone(user.phone) === normalizePhone(orderDetails.driverPhone)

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

  // Use active offers count from API
  const activeOffersCount = orderDetails?.activeOffersCount ?? 0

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

  const handleSubmitReview = async () => {
    if (rating === 0) {
      toast({
        variant: "destructive",
        title: "Rating required",
        description: "Please select a rating before submitting.",
      })
      return
    }

    try {
      await createReviewMutation.mutateAsync({
        orderId,
        rating,
        comment: comment.trim() || undefined,
      })
    } catch (error) {
      // Error is handled by mutation onError
    }
  }

  // Optional override not needed anymore; OrderCancellationSection handles Turnstile + API

  // Build tracking info from API data (timeline is now included in orderDetails)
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
    hasOwnVehicle: orderDetails.hasOwnVehicle,
    driverName: orderDetails.driverName,
    driverPhone: orderDetails.driverPhone,
    vehicleNumber: orderDetails.vehicleNumber,
    timeline: {
      placedAt: orderDetails.timeline.placedAt,
      scheduledFor: orderDetails.timeline.scheduledFor,
      scheduledWindow: orderDetails.timeline.scheduledWindow,
      pendingAt: orderDetails.timeline.pendingAt,
      confirmedAt: orderDetails.timeline.confirmedAt,
      dispatchedAt: orderDetails.timeline.dispatchedAt,
      arrivedAt: orderDetails.timeline.arrivedAt,
      buyerOnWayAt: orderDetails.timeline.buyerOnWayAt,
      buyerArrivedAt: orderDetails.timeline.buyerArrivedAt,
      deliveredAt:
        orderDetails.timeline.deliveredAt || orderDetails.deliveredAt,
      cancelledAt: orderDetails.timeline.cancelledAt,
    },
    cancellationReason: orderDetails.cancellationReason,
    cancelledBy: orderDetails.cancelledBy,
    cancelledAtStage: orderDetails.cancelledAtStage,
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      <ClearPendingAction />
      <OrderDetailsHeader
        activeOffersCount={activeOffersCount}
        canReview={canReview}
        createdAt={orderDetails.createdAt}
        expiresAt={orderDetails.expiresAt}
        orderId={orderDetails.id}
        rawStatus={orderDetails.status}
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

      {/* Start Ride Card - Prominent at the top when order is confirmed and buyer has own vehicle */}
      {orderDetails.status === "ORDER_CONFIRMED" &&
        orderDetails.hasOwnVehicle &&
        !orderDetails.driverCode && (
          <StartRideCard
            hasDriverCode={!!orderDetails.driverCode}
            onStartRide={() => setShowStartRideModal(true)}
          />
        )}

      {/* Transport Code Display - Show at the top when code is generated (only for third-party drivers, not when buyer is driver) */}
      {orderDetails.status === "ORDER_CONFIRMED" &&
        orderDetails.hasOwnVehicle &&
        orderDetails.driverCode &&
        !isBuyerDriver && (
          <TransportCodeDisplay
            codeExpiresAt={orderDetails.codeExpiresAt}
            codeGeneratedAt={orderDetails.codeGeneratedAt}
            driverCode={orderDetails.driverCode}
            driverName={orderDetails.driverName}
            driverPhone={orderDetails.driverPhone}
            isCodeVerified={orderDetails.isCodeVerified}
            orderId={orderDetails.id}
            onCodeRegenerated={() => {
              // Refetch order details
            }}
          />
        )}

      {/* Buyer Arrived Card - Show when buyer is transporting themselves and has started ride */}
      {isBuyerDriver &&
        orderDetails.hasOwnVehicle &&
        orderDetails.driverName &&
        orderDetails.driverPhone &&
        orderDetails.vehicleNumber &&
        (orderDetails.status === "BUYER_ON_WAY" ||
          orderDetails.status === "BUYER_ARRIVED") && (
          <BuyerArrivedCard
            driverName={orderDetails.driverName}
            driverPhone={orderDetails.driverPhone}
            farmLocation={orderDetails.sellerInfo?.farmLocation}
            isBuyerArrived={orderDetails.status === "BUYER_ARRIVED"}
            orderId={orderDetails.id}
            orderStatus={orderDetails.status}
            sellerLocation={orderDetails.sellerInfo?.sellerLocation}
            sellerPhone={orderDetails.sellerInfo?.phone}
            vehicleNumber={orderDetails.vehicleNumber}
            sellerCountryCode={
              orderDetails.sellerInfo?.phone ? "+92" : undefined
            }
          />
        )}

      <div className="grid grid-cols-1 gap-6">
        {/* Order Information */}
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
          <ProductDetailsCard
            buyerServiceFee={orderDetails.buyerServiceFee}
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
            deliveryDistrict={orderDetails.deliveryDistrict}
            deliveryLocation={orderDetails.deliveryLocation}
            deliveryProvince={orderDetails.deliveryProvince}
            deliveryTehsil={orderDetails.deliveryTehsil}
            deliveryTimeSlot={orderDetails.deliveryTimeSlot}
            hasOwnVehicle={orderDetails.hasOwnVehicle}
            orderStatus={orderDetails.status}
          />
        </div>

        {/* Seller Information - Show when order is confirmed and beyond */}
        {orderDetails.sellerInfo &&
          [
            "ORDER_CONFIRMED",
            "ORDER_DISPATCHED",
            "ORDER_ARRIVED",
            "ORDER_DELIVERED",
            "BUYER_ON_WAY",
            "BUYER_ARRIVED",
          ].includes(orderDetails.status) && (
            <SellerInfoCard sellerInfo={orderDetails.sellerInfo} />
          )}
      </div>

      {/* Transport/Tracking details - Show when order is in transport-related statuses */}
      {(orderDetails.status === "BUYER_ON_WAY" ||
        orderDetails.status === "BUYER_ARRIVED" ||
        orderDetails.status === "ORDER_DISPATCHED" ||
        orderDetails.status === "ORDER_ARRIVED" ||
        orderDetails.status === "ORDER_DELIVERED") &&
        (orderDetails.driverName ||
          orderDetails.driverPhone ||
          orderDetails.vehicleNumber) && (
          <TransportDetailsCard
            driverName={orderDetails.driverName}
            driverPhone={orderDetails.driverPhone}
            orderId={orderDetails.id}
            orderStatus={orderDetails.status}
            sellerPhone={orderDetails.sellerInfo?.phone}
            vehicleNumber={orderDetails.vehicleNumber}
            showShareLocation={Boolean(
              orderDetails.hasOwnVehicle &&
                (orderDetails.isCodeVerified || isBuyerDriver) &&
                (orderDetails.status === "BUYER_ON_WAY" ||
                  orderDetails.status === "BUYER_ARRIVED" ||
                  orderDetails.status === "ORDER_DISPATCHED" ||
                  orderDetails.status === "ORDER_ARRIVED")
            )}
          />
        )}

      {/* Order Tracking History section remains on page without a separate button */}
      <TrackingSection tracking={trackingInfo} />

      {/* Cancellation section always at the end; button disabled unless PENDING */}
      <OrderCancellationSection
        expiresAt={orderDetails.expiresAt}
        orderId={orderDetails.id}
        status={orderDetails.status}
      />

      {/* {orderDetails.status === "ORDER_CANCELLED" && (
        <CancellationDetails
          cancellationReason={orderDetails.cancellationReason}
          cancelledAt={trackingInfo.timeline.cancelledAt}
          cancelledAtStage={orderDetails.cancelledAtStage}
          cancelledBy={orderDetails.cancelledBy}
          onContactSupport={() => router.push("/support")}
          onPlaceNewOrder={() => router.push("/client/orders/new")}
        />
      )} */}

      <ReviewModal
        comment={comment}
        isSubmitting={createReviewMutation.isPending}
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

      {/* Start Ride Modal */}
      <StartRideModal
        open={showStartRideModal}
        orderId={orderDetails.id}
        onOpenChange={setShowStartRideModal}
        onSuccess={() => {
          // Code generated successfully, component will refetch
        }}
      />
    </div>
  )
}
