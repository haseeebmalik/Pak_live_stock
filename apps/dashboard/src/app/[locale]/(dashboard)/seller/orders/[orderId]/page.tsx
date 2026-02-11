/* eslint-disable @typescript-eslint/no-unnecessary-condition, react/jsx-sort-props*/
/* eslint-disable no-nested-ternary, react/jsx-max-depth, react/no-unescaped-entities */
/* eslint-disable max-lines */
"use client"

import { useEffect, useMemo, useState } from "react"
import type { ComponentProps } from "react"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import type { $Enums } from "@package/db"

import { isOfferExpired } from "@/lib/sellerStatusAndDateUtils/offerUtils"
import {
  getSellerOrderDisplayStatus,
  isSellerOfferActive,
} from "@/lib/sellerStatusAndDateUtils/orderUtils"
import { api } from "@/lib/trpc/react"

import {
  BuyerArrivedDeliveryCard,
  CancellationDetails,
  CounterOfferNotification,
  OrderCancellationSection,
  OrderDetailsHeader,
  OrderInformationSection,
  OrderTrackingHistory,
  ReviewModal,
  SellerArrivedCard,
  SellerDeliveredCard,
  SellerTransportCodeDisplay,
  SimpleReportDialog,
  StartDispatchCard,
  StartDispatchModal,
  TransportDetailsCard,
} from "../../../_components/Seller/Orders"

// Removed custom formatDate - using centralized time formatting

type TrackingSectionProps = ComponentProps<typeof OrderTrackingHistory>

function TrackingSection(props: TrackingSectionProps) {
  return <OrderTrackingHistory {...props} />
}

function parseDeliveryLocation(deliveryLocation: string | unknown): {
  coordinates: { lat: number; lng: number }
  googleMapsUrl: string
  fullAddress: string
} {
  try {
    const parsed =
      typeof deliveryLocation === "string"
        ? JSON.parse(deliveryLocation)
        : deliveryLocation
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
      googleMapsUrl: String(deliveryLocation),
      fullAddress: String(deliveryLocation),
    }
  } catch {
    // If parsing fails, create a basic DeliveryAddress from string
    return {
      coordinates: { lat: 0, lng: 0 },
      googleMapsUrl: String(deliveryLocation),
      fullAddress: String(deliveryLocation),
    }
  }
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
  const { t } = useTranslation("orderDetail")
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [openSimpleReport, setOpenSimpleReport] = useState(false)
  const [reports, setReports] = useState<ReportData[]>([])
  const [isMarkingDelivered, setIsMarkingDelivered] = useState(false)
  const [showDeliveredConfirmation, setShowDeliveredConfirmation] =
    useState(false)
  const [showStartDispatchModal, setShowStartDispatchModal] = useState(false)
  const [isMarkingArrived, setIsMarkingArrived] = useState(false)
  const [showArrivedConfirmation, setShowArrivedConfirmation] = useState(false)

  // Avoid hydration mismatch by deferring time-based checks to client
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Get TRPC utils for query invalidation
  const utils = api.useUtils()

  // Invalidate related queries on mount (not the current query to avoid double refetch)
  // This keeps other pages/components in sync without causing duplicate API calls
  useEffect(() => {
    void utils.seller.getOrders.invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]) // Run when orderId changes

  // Fetch order details from API
  // Using refetchOnMount: true ensures fresh data on page visit without duplicate calls
  const {
    data: orderDetails,
    isLoading: isOrderLoading,
    error: orderError,
  } = api.seller.getOrderDetail.useQuery(
    { orderId },
    {
      refetchOnMount: true, // Refetch if stale when component mounts (single API call)
      refetchOnWindowFocus: true, // Refresh when user returns to tab
      refetchOnReconnect: true, // Refresh after network reconnect
    }
  )

  // Reset isMarkingArrived when order status changes and card should no longer be shown
  useEffect(() => {
    if (orderDetails && orderDetails.status !== "ORDER_DISPATCHED") {
      setIsMarkingArrived(false)
    }
  }, [orderDetails])

  const showViewOffer = useMemo(() => {
    if (!orderDetails) return false
    // Only allow viewing offer while order is pending and the offer is active and not expired
    const isOrderPending = orderDetails.status === "ORDER_PENDING"
    const myOfferStatus = orderDetails.myOfferStatus
    const offerActive = isSellerOfferActive(myOfferStatus)
    const offerStillValid = orderDetails.offerExpiresAt
      ? !isOfferExpired(orderDetails.offerExpiresAt)
      : true
    return Boolean(
      orderDetails.hasMyOffer &&
        isOrderPending &&
        offerActive &&
        offerStillValid
    )
  }, [orderDetails])

  const hasCounterOffer = useMemo(() => {
    if (!orderDetails) return false
    return (
      orderDetails.hasCounterOffer &&
      orderDetails.myOfferStatus === "OFFER_COUNTERED"
    )
  }, [orderDetails])

  // Check if review is allowed (within 14 days of delivery) - client-only
  const canReview = useMemo(() => {
    if (!mounted || !orderDetails) return false
    if (orderDetails.status !== "ORDER_DELIVERED" || orderDetails.hasReview)
      return false
    if (!orderDetails.deliveredAt) return false
    const deliveredDate = new Date(orderDetails.deliveredAt)
    const now = new Date()
    const daysDiff =
      (now.getTime() - deliveredDate.getTime()) / (1000 * 60 * 60 * 24)
    return daysDiff <= 14
  }, [mounted, orderDetails])

  // Use active offers count from API
  const activeOffersCount = orderDetails?.activeOffersCount ?? 0

  // Create a mock order object for the display status function - only on client side
  const displayStatus = useMemo(() => {
    if (!orderDetails) {
      return {
        label: t("seller.trackingSteps.pending"),
        labelKey: "PENDING" as const,
        className: "bg-gray-100 text-gray-800",
      }
    }

    const orderForStatus = {
      id: orderDetails.id,
      status: orderDetails.status,
      myOfferStatus: orderDetails.myOfferStatus || "NO_OFFER",
      offersCount: activeOffersCount,
      offerExpiresAt: orderDetails.offerExpiresAt,
      expiresAt: orderDetails.expiresAt,
      createdAt: orderDetails.createdAt,
    }

    return getSellerOrderDisplayStatus(orderForStatus)
  }, [orderDetails, activeOffersCount, t])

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
          myOfferStatus: updatedOrder.myOfferStatus ?? oldData.myOfferStatus,
          hasOwnVehicle: updatedOrder.hasOwnVehicle ?? oldData.hasOwnVehicle,
          deliveredAt: updatedOrder.timeline.deliveredAt,
          isSellerSelfDispatching:
            updatedOrder.isSellerSelfDispatching ??
            oldData.isSellerSelfDispatching,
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

  // Mark seller as arrived mutation (when seller is transporting themselves)
  const markSellerArrived = api.seller.markSellerArrivedAtBuyer.useMutation({
    onSuccess: () => {
      // Don't reset isMarkingArrived here - keep button disabled until order status updates
      // The card will disappear once status changes to ORDER_ARRIVED
      setShowArrivedConfirmation(false)
      // Invalidate and refetch order details to update status
      void utils.seller.getOrderDetail.invalidate({ orderId })
    },
    onError: () => {
      setIsMarkingArrived(false)
    },
  })

  const handleMarkArrived = async () => {
    setIsMarkingArrived(true)
    setShowArrivedConfirmation(false)
    try {
      await markSellerArrived.mutateAsync({ orderId })
    } catch (error) {
      setIsMarkingArrived(false)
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
            {t("header.back")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{t("error.orderNotFound")}</h1>
            <p className="text-muted-foreground">
              {orderError?.message || t("error.orderNotFoundMessage")}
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
    myOfferStatus: orderDetails.myOfferStatus,
    hasOwnVehicle: orderDetails.hasOwnVehicle,
  }

  const showDeliveryCard =
    orderDetails.hasOwnVehicle &&
    orderDetails.status === "BUYER_ARRIVED" &&
    !orderDetails.timeline.deliveredAt

  // Check if seller is transporting themselves (no driverCode means seller is driver)
  const isSellerDriver =
    !orderDetails.hasOwnVehicle &&
    !(orderDetails as unknown as { driverCode?: string }).driverCode

  // Show order arrived card with button when seller is transporting themselves and status is ORDER_DISPATCHED
  const showSellerArrivedCard =
    isSellerDriver &&
    orderDetails.status === "ORDER_DISPATCHED" &&
    !orderDetails.timeline.deliveredAt

  // Show order delivered card ONLY when seller is the driver (not third-party driver)
  // Third-party drivers use the transport verification page to mark as delivered
  const showSellerDeliveredCard =
    isSellerDriver &&
    orderDetails.status === "ORDER_ARRIVED" &&
    !orderDetails.timeline.deliveredAt

  return (
    <div className="container mx-auto max-w-full space-y-6 overflow-x-hidden p-4">
      <OrderDetailsHeader
        canReview={canReview}
        createdAt={orderDetails.createdAt}
        hasCounterOffer={hasCounterOffer}
        orderId={orderDetails.id}
        showViewOffer={showViewOffer}
        status={t(`tracking.statuses.${displayStatus.labelKey}`, {
          defaultValue: displayStatus.label,
        })}
        statusClassName={displayStatus.className}
        onOpenSimpleReport={() => setOpenSimpleReport(true)}
        onShowReviewModal={() => setShowReviewModal(true)}
      />

      {/* Counter Offer Notification */}
      {hasCounterOffer && (
        <CounterOfferNotification orderId={orderDetails.id} />
      )}

      {/* Start Dispatch Card - Show when seller is offering transport and order is confirmed */}
      {!orderDetails.hasOwnVehicle &&
        orderDetails.status === "ORDER_CONFIRMED" &&
        !(orderDetails as unknown as { driverCode?: string }).driverCode && (
          <StartDispatchCard
            hasDriverCode={
              !!(orderDetails as unknown as { driverCode?: string }).driverCode
            }
            onStartDispatch={() => setShowStartDispatchModal(true)}
          />
        )}

      {/* Transport Code Display - Show when code is generated (only for third-party drivers, not when seller is driver) */}
      {!orderDetails.hasOwnVehicle &&
        orderDetails.status === "ORDER_CONFIRMED" &&
        (orderDetails as unknown as { driverCode?: string }).driverCode && (
          <SellerTransportCodeDisplay
            driverName={orderDetails.driverName}
            driverPhone={orderDetails.driverPhone}
            orderId={orderDetails.id}
            codeExpiresAt={
              (
                orderDetails as unknown as {
                  codeExpiresAt?: string
                }
              ).codeExpiresAt
            }
            codeGeneratedAt={
              (
                orderDetails as unknown as {
                  codeGeneratedAt?: string
                }
              ).codeGeneratedAt
            }
            driverCode={
              (orderDetails as unknown as { driverCode?: string }).driverCode
            }
            isCodeVerified={
              (
                orderDetails as unknown as {
                  isCodeVerified?: boolean
                }
              ).isCodeVerified
            }
            onCodeRegenerated={() => {
              // Refetch order details
            }}
          />
        )}

      {/* Delivery Card - Show when buyer has own vehicle and has arrived - Above Product Details */}
      {showDeliveryCard && (
        <BuyerArrivedDeliveryCard
          isMarkingDelivered={isMarkingDelivered}
          showDeliveredConfirmation={showDeliveredConfirmation}
          onMarkDelivered={handleMarkDelivered}
          onOpenChange={setShowDeliveredConfirmation}
        />
      )}

      {/* Order Arrived Card - Show when seller is transporting themselves and status is ORDER_DISPATCHED */}
      {showSellerArrivedCard && (
        <SellerArrivedCard
          buyerLocation={orderDetails.deliveryLocation}
          isMarkingArrived={isMarkingArrived}
          showArrivedConfirmation={showArrivedConfirmation}
          buyerPhone={
            orderDetails.isSellerSelfDispatching
              ? orderDetails.buyerInfo?.phone
              : undefined
          }
          onMarkArrived={handleMarkArrived}
          onOpenChange={setShowArrivedConfirmation}
        />
      )}

      {/* Order Delivered Card - Show when seller is offering transport and order has arrived */}
      {showSellerDeliveredCard && (
        <SellerDeliveredCard
          isMarkingDelivered={isMarkingDelivered}
          showDeliveredConfirmation={showDeliveredConfirmation}
          onMarkDelivered={handleMarkDelivered}
          onOpenChange={setShowDeliveredConfirmation}
        />
      )}

      <OrderInformationSection
        orderDetails={orderDetails}
        parseDeliveryLocation={parseDeliveryLocation}
      />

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

      {/* Start Dispatch Modal */}
      <StartDispatchModal
        open={showStartDispatchModal}
        orderId={orderDetails.id}
        onOpenChange={setShowStartDispatchModal}
        onSuccess={() => {
          // Code generated successfully, component will refetch
        }}
      />
    </div>
  )
}
