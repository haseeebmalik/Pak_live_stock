/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useEffect, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import { Button } from "@package/ui/button"
import { AlertCircle, ArrowLeft, Bell } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"
import type { ChickenWeightRange } from "@package/utils"

import {
  getBidsForSellerOrder,
  getSellerOrderById,
} from "@/lib/mock/sellerData"
import { isBidExpired } from "@/lib/sellerStatusAndDateUtils/bidUtils"
import {
  getSellerOrderDisplayStatus,
  isSellerBidActive,
} from "@/lib/sellerStatusAndDateUtils/orderUtils"

import {
  CancellationDetails,
  DeliveryDetailsCard,
  OrderCancellationSection,
  OrderDetailsHeader,
  OrderTrackingHistory,
  ProductDetailsCard,
  ReviewModal,
  SimpleReportDialog,
  TransportDetailsCard,
} from "../../../_components/Seller/Orders"

// Removed custom formatDate - using centralized time formatting

type TrackingSectionProps = ComponentProps<typeof OrderTrackingHistory>

function TrackingSection(props: TrackingSectionProps) {
  return <OrderTrackingHistory {...props} />
}

type ReportData = {
  id: string
  reason: string
  status: $Enums.ReportStatus
  createdAt: string
}

export default function SellerOrderDetailsPage({
  params,
}: {
  params: { orderId: string }
}) {
  const router = useRouter()
  const { orderId } = params
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [openSimpleReport, setOpenSimpleReport] = useState(false)
  const [reports, setReports] = useState<ReportData[]>([])

  // Avoid hydration mismatch by deferring time-based checks to client
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Fetch order details from centralized mock
  const orderDetails = getSellerOrderById(orderId)
  const showViewBid = useMemo(() => {
    if (!orderDetails) return false
    // Only allow viewing bid while order is pending and the bid is active and not expired
    const isOrderPending = orderDetails.status === "ORDER_PENDING"
    const myBidStatus = orderDetails.myBidStatus
    const bidActive = isSellerBidActive(myBidStatus)
    const bidStillValid = orderDetails.bidExpiresAt
      ? !isBidExpired(orderDetails.bidExpiresAt)
      : true
    return Boolean(
      orderDetails.hasMyBid && isOrderPending && bidActive && bidStillValid
    )
  }, [orderDetails])

  const hasCounterOffer = useMemo(() => {
    if (!orderDetails) return false
    return (
      orderDetails.hasCounterOffer &&
      orderDetails.myBidStatus === "BID_COUNTERED"
    )
  }, [orderDetails])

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
    const bids = getBidsForSellerOrder(orderId)
    const now = new Date()
    return bids.filter((bid) => {
      const created = new Date(bid.createdAt)
      const expires = new Date(bid.expiresAt)
      return (
        created <= now &&
        expires > now &&
        bid.status === "PENDING" &&
        bid.orderId === orderId
      )
    }).length
  }, [mounted, orderDetails, orderId])

  // Create a mock order object for the display status function - only on client side
  const displayStatus = useMemo(() => {
    if (!orderDetails) {
      return { label: "Loading...", className: "bg-gray-100 text-gray-800" }
    }

    const orderForStatus = {
      id: orderDetails.id,
      status: orderDetails.status,
      myBidStatus: orderDetails.myBidStatus || "NO_BID",
      bidsCount: activeBidsCount,
      bidExpiresAt: orderDetails.bidExpiresAt,
      expiresAt: orderDetails.expiresAt,
      createdAt: orderDetails.createdAt,
    }

    return getSellerOrderDisplayStatus(orderForStatus)
  }, [orderDetails, activeBidsCount])

  // Early returns after all hooks
  if (!mounted) {
    return null
  }

  if (!orderDetails) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Order Not Found</h1>
            <p className="text-muted-foreground">
              The requested order could not be found.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Prepare tracking information for the tracking component
  const trackingInfo = {
    orderId: orderDetails.id,
    status: orderDetails.status,
    createdAt: orderDetails.createdAt,
    updatedAt: orderDetails.updatedAt,
    confirmedAt: orderDetails.confirmedAt,
    dispatchedAt: orderDetails.dispatchedAt,
    deliveredAt: orderDetails.deliveredAt,
    arrivedAt: orderDetails.arrivedAt,
    cancelledAt: orderDetails.cancelledAt,
    cancelledAtStage: orderDetails.cancelledAtStage,
    driverName: orderDetails.driverName,
    driverPhone: orderDetails.driverPhone,
    vehicleNumber: orderDetails.vehicleNumber,
    whatsappLocationLink: orderDetails.whatsappLocationLink,
    myBidStatus: orderDetails.myBidStatus,
  }

  return (
    <div className="container mx-auto max-w-full space-y-6 overflow-x-hidden p-4">
      <OrderDetailsHeader
        canReview={canReview}
        createdAt={orderDetails.createdAt}
        hasCounterOffer={hasCounterOffer}
        orderId={orderDetails.id}
        showViewBid={showViewBid}
        status={displayStatus.label}
        statusClassName={displayStatus.className}
        onOpenSimpleReport={() => setOpenSimpleReport(true)}
        onShowReviewModal={() => setShowReviewModal(true)}
      />

      {/* Counter Offer Notification */}
      {hasCounterOffer && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0">
              <Bell className="size-5 text-orange-600" />
            </div>
            <div className="flex-1">
              <h4 className="mb-1 text-sm font-semibold text-orange-900">
                Buyer Counter Offer Received
              </h4>
              <p className="text-sm text-orange-700">
                The buyer has sent a counter offer against your bid. Review the
                details and respond accordingly.
              </p>
              <Button
                className="mt-2 bg-orange-600 text-white hover:bg-orange-700"
                size="sm"
                onClick={() =>
                  router.push(`/seller/orders/${orderDetails.id}/negotiate`)
                }
              >
                <AlertCircle className="mr-2 size-4" />
                Review Counter Offer
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {/* Order Information */}
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
          <ProductDetailsCard
            eggSize={orderDetails.eggSize}
            eggSubtype={orderDetails.eggSubtype as string | undefined}
            expiresAt={orderDetails.expiresAt}
            pricePerUnit={orderDetails.pricePerUnit}
            productType={orderDetails.productType}
            quantity={orderDetails.quantityFormatted}
            status={orderDetails.status}
            subtype={orderDetails.productSubtype}
            totalAmount={orderDetails.totalAmountFormatted}
            eggCategory={
              orderDetails.eggCategory as
                | "TABLE_EGGS"
                | "HATCHING_EGGS"
                | undefined
            }
            weightRangeInKgPerUnit={
              orderDetails.weightRangeInKgPerUnit as
                | ChickenWeightRange
                | undefined
            }
          />
          <DeliveryDetailsCard
            buyerName={orderDetails.buyerName}
            buyerPhone={orderDetails.buyerPhone}
            deliveryDate={orderDetails.deliveryDate}
            deliveryLocation={orderDetails.deliveryLocation}
            deliveryTimeSlot={orderDetails.deliveryTimeSlot}
            orderStatus={orderDetails.status}
          />
        </div>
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
      <div id="tracking">
        <TrackingSection tracking={trackingInfo} />
      </div>

      {/* Cancellation section - only show if order is cancelled */}
      {orderDetails.status === "ORDER_CANCELLED" && (
        <>
          <OrderCancellationSection
            cancellationReason="Order was cancelled"
            cancelledAt={orderDetails.cancelledAt}
            cancelledAtStage={orderDetails.cancelledAtStage}
          />
          <CancellationDetails
            cancellationReason="Order was cancelled"
            cancelledAt={orderDetails.cancelledAt}
            cancelledBy="SELLER"
          />
        </>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <ReviewModal
          initialComment=""
          initialRating={0}
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          onSubmit={() => {
            // Handle review submission
            setShowReviewModal(false)
          }}
        />
      )}

      {/* Simple Report Dialog */}
      <SimpleReportDialog
        isOpen={openSimpleReport}
        reports={reports}
        onClose={() => setOpenSimpleReport(false)}
        onReportsChange={setReports}
        onSubmit={() => {
          // Handle report submission
          setOpenSimpleReport(false)
        }}
      />
    </div>
  )
}
