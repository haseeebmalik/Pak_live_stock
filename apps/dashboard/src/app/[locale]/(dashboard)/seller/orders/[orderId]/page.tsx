/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
/* eslint-disable no-nested-ternary, react/jsx-max-depth, react/no-unescaped-entities */
"use client"

import { useEffect, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@package/ui/alert-dialog"
import { Button } from "@package/ui/button"
import { AlertCircle, ArrowLeft, Bell, CheckCircle, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"
import type { ChickenWeightRange } from "@package/utils"

import { isBidExpired } from "@/lib/sellerStatusAndDateUtils/bidUtils"
import {
  getSellerOrderDisplayStatus,
  isSellerBidActive,
} from "@/lib/sellerStatusAndDateUtils/orderUtils"
import { api } from "@/lib/trpc/react"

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
  const [isMarkingDelivered, setIsMarkingDelivered] = useState(false)
  const [showDeliveredConfirmation, setShowDeliveredConfirmation] =
    useState(false)

  // Avoid hydration mismatch by deferring time-based checks to client
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Get TRPC utils for query invalidation
  const utils = api.useUtils()

  // Fetch order details from API
  const {
    data: orderDetails,
    isLoading: isOrderLoading,
    error: orderError,
  } = api.seller.getOrderDetail.useQuery({ orderId })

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

  // Use active bids count from API
  const activeBidsCount = orderDetails?.activeBidsCount ?? 0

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

  // Mark order as delivered mutation - must be called before any early returns
  const markOrderDelivered = api.seller.markOrderDelivered.useMutation({
    onSuccess: (updatedOrder) => {
      // Update the query cache with latest order data for immediate UI updates
      utils.seller.getOrderDetail.setData({ orderId }, (oldData) => {
        if (!oldData) return oldData

        return {
          ...oldData,
          status: updatedOrder.status,
          updatedAt: updatedOrder.updatedAt,
          timeline: updatedOrder.timeline,
          cancelledAtStage: updatedOrder.cancelledAtStage,
          driverName: updatedOrder.driverName,
          driverPhone: updatedOrder.driverPhone,
          vehicleNumber: updatedOrder.vehicleNumber,
          buyerInfo: oldData.buyerInfo
            ? {
                ...oldData.buyerInfo,
                phone: updatedOrder.buyerInfo?.phone ?? oldData.buyerInfo.phone,
              }
            : (updatedOrder.buyerInfo ?? oldData.buyerInfo),
          myBidStatus: updatedOrder.myBidStatus ?? oldData.myBidStatus,
          hasOwnVehicle: updatedOrder.hasOwnVehicle ?? oldData.hasOwnVehicle,
          deliveredAt: updatedOrder.timeline.deliveredAt,
        }
      })

      setIsMarkingDelivered(false)
    },
    onError: () => {
      setIsMarkingDelivered(false)
    },
  })

  const handleMarkDelivered = async () => {
    setIsMarkingDelivered(true)
    setShowDeliveredConfirmation(false)
    try {
      await markOrderDelivered.mutateAsync({ orderId })
    } catch (error) {
      setIsMarkingDelivered(false)
    }
  }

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
    confirmedAt: orderDetails.timeline.confirmedAt,
    dispatchedAt: orderDetails.timeline.dispatchedAt,
    deliveredAt: orderDetails.timeline.deliveredAt,
    arrivedAt: orderDetails.timeline.arrivedAt,
    buyerOnWayAt: orderDetails.timeline.buyerOnWayAt,
    buyerArrivedAt: orderDetails.timeline.buyerArrivedAt,
    cancelledAt: orderDetails.timeline.cancelledAt,
    cancelledAtStage: orderDetails.cancelledAtStage,
    driverName: orderDetails.driverName,
    driverPhone: orderDetails.driverPhone,
    vehicleNumber: orderDetails.vehicleNumber,
    buyerPhone: orderDetails.buyerInfo?.phone,
    myBidStatus: orderDetails.myBidStatus,
    hasOwnVehicle: orderDetails.hasOwnVehicle,
  }

  const showDeliveryCard =
    orderDetails.hasOwnVehicle &&
    orderDetails.status === "BUYER_ARRIVED" &&
    !orderDetails.timeline.deliveredAt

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

      {/* Delivery Card - Show when buyer has own vehicle and has arrived - Above Product Details */}
      {showDeliveryCard && (
        <div className="rounded-lg border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 p-4 shadow-md">
          <div className="flex items-start gap-3">
            <div className="shrink-0 rounded-full bg-orange-100 p-2">
              <CheckCircle className="size-5 text-orange-600" />
            </div>
            <div className="flex-1">
              <h4 className="mb-1 text-sm font-semibold text-orange-900">
                Buyer Has Arrived
              </h4>
              <p className="mb-3 text-sm text-orange-700">
                The buyer has arrived at your farm. Once you've handed over the
                order, mark it as delivered.
              </p>
              <div className="flex justify-center md:justify-start">
                <AlertDialog
                  open={showDeliveredConfirmation}
                  onOpenChange={setShowDeliveredConfirmation}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      className="w-full bg-orange-600 text-white shadow-md hover:bg-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8"
                      disabled={isMarkingDelivered}
                      size="sm"
                    >
                      {isMarkingDelivered ? (
                        <>
                          <Clock className="mr-2 size-4 animate-spin" />
                          Marking as Delivered...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 size-4" />
                          Order Delivered
                        </>
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <CheckCircle className="size-5 text-orange-600" />
                        Confirm Order Delivery
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you have handed over the order to the
                        buyer? This action will mark the order as delivered and
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-lg">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="rounded-lg bg-orange-600 hover:bg-orange-700"
                        onClick={handleMarkDelivered}
                      >
                        Yes, Order is Delivered
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </div>
      )}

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
            subtype={orderDetails.productSubType || ""}
            totalAmount={orderDetails.totalAmount}
            weightRangeInKgPerUnit={
              orderDetails.weightRangeInKgPerUnit as
                | ChickenWeightRange
                | undefined
            }
          />
          <DeliveryDetailsCard
            buyerName={orderDetails.buyerInfo.name}
            buyerPhone={orderDetails.buyerInfo.phone}
            deliveryDate={orderDetails.deliveryDate}
            deliveryDistrict={orderDetails.deliveryDistrict}
            deliveryProvince={orderDetails.deliveryProvince}
            deliveryTehsil={orderDetails.deliveryTehsil}
            deliveryTimeSlot={orderDetails.deliveryTimeSlot}
            orderStatus={orderDetails.status}
            deliveryLocation={(() => {
              try {
                const parsed =
                  typeof orderDetails.deliveryLocation === "string"
                    ? JSON.parse(orderDetails.deliveryLocation)
                    : orderDetails.deliveryLocation
                if (
                  parsed &&
                  typeof parsed === "object" &&
                  "fullAddress" in parsed &&
                  "googleMapsUrl" in parsed
                ) {
                  return parsed as {
                    coordinates: { lat: number; lng: number }
                    googleMapsUrl: string
                    fullAddress: string
                  }
                }
                // Fallback: create a basic DeliveryAddress from string
                return {
                  coordinates: { lat: 0, lng: 0 },
                  googleMapsUrl: orderDetails.deliveryLocation,
                  fullAddress: orderDetails.deliveryLocation,
                }
              } catch {
                // If parsing fails, create a basic DeliveryAddress from string
                return {
                  coordinates: { lat: 0, lng: 0 },
                  googleMapsUrl: orderDetails.deliveryLocation,
                  fullAddress: orderDetails.deliveryLocation,
                }
              }
            })()}
          />
        </div>
      </div>

      {/* Transport/Tracking details - Show when order is in transport-related statuses */}
      {(orderDetails.status === "BUYER_ARRIVED" ||
        orderDetails.status === "BUYER_ON_WAY" ||
        orderDetails.status === "ORDER_DISPATCHED" ||
        orderDetails.status === "ORDER_ARRIVED" ||
        orderDetails.status === "ORDER_DELIVERED") &&
        (orderDetails.driverName ||
          orderDetails.driverPhone ||
          orderDetails.vehicleNumber) && (
          <TransportDetailsCard
            driverCountryCode="+92"
            driverName={orderDetails.driverName}
            driverPhone={orderDetails.driverPhone}
            orderId={orderDetails.id}
            orderStatus={orderDetails.status}
            vehicleNumber={orderDetails.vehicleNumber}
            showShareLocation={
              (orderDetails.status === "BUYER_ON_WAY" ||
                orderDetails.status === "BUYER_ARRIVED") &&
              Boolean(orderDetails.driverPhone)
            }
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
            cancellationReason={orderDetails.cancellationReason}
            cancelledAt={orderDetails.timeline.cancelledAt}
            cancelledAtStage={orderDetails.cancelledAtStage}
          />
          <CancellationDetails
            cancellationReason={orderDetails.cancellationReason}
            cancelledAt={orderDetails.timeline.cancelledAt}
            cancelledBy={orderDetails.cancelledBy || "SELLER"}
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
        orderId={orderDetails.id}
        reports={reports}
        onClose={() => setOpenSimpleReport(false)}
        onReportsChange={setReports}
      />
    </div>
  )
}
