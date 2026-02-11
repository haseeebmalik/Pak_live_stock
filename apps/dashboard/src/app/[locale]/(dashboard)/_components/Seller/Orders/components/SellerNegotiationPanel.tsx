/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { $Enums } from "@package/db"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useToast } from "@package/ui/toast"
import { useParams } from "next/navigation"

import type {
  SellerNegotiationContext,
  SellerOfferData,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { GovernmentPortals } from "@/app/[locale]/(dashboard)/_components/Client/components/GovernmentPortals"
import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

import { OfferSentDetails } from "./OfferSentDetails"
import { SimpleCounterResponse } from "./SimpleCounterResponse"
import { SimpleOfferForm } from "./SimpleOfferForm"

type OrderContext = SellerNegotiationContext

function useSellerNegotiationContext(): {
  order: OrderContext | null
  offer: SellerOfferData | null
  isLoading: boolean
} {
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId as string

  const utils = api.useUtils()

  // Fetch order detail for negotiation
  const {
    data: orderData,
    isLoading: isLoadingOrder,
    error: orderError,
    refetch: refetchOrderData,
  } = api.seller.getOrderDetailForNegotiation.useQuery(
    { orderId },
    {
      enabled: !!orderId,
      retry: false,
      // Always consider data stale to force refetch when returning
      staleTime: 0,
      // Refetch when window regains focus to keep data fresh
      refetchOnWindowFocus: true,
      // Refetch when network reconnects
      refetchOnReconnect: true,
      // Refetch on mount to ensure latest data when component loads
      refetchOnMount: true,
    }
  )

  // Refetch data when component mounts (when returning from capacity update)
  useEffect(() => {
    if (orderId) {
      // Invalidate cache and refetch to get fresh farm capacity data
      void (async () => {
        await utils.seller.getOrderDetailForNegotiation.invalidate({ orderId })
        await refetchOrderData()
      })()
    }
  }, [orderId, refetchOrderData, utils])

  const isLoading = isLoadingOrder

  // Return loading state
  if (isLoading) {
    return { order: null, offer: null, isLoading: true }
  }

  // Return error state (order not found)
  if (orderError || !orderData) {
    return { order: null, offer: null, isLoading: false }
  }

  // Transform order data to SellerNegotiationContext
  const order: OrderContext = {
    orderId: orderData.orderId,
    productType: orderData.productType,
    subtype: orderData.subtype,
    quantity: orderData.quantity,
    unit: orderData.unit,
    buyerName: orderData.buyerName,
    deliveryDate: orderData.deliveryDate,
    deliveryTimeSlot: orderData.deliveryTimeSlot,
    deliveryLocation: orderData.deliveryLocation,
    deliveryProvince: orderData.deliveryProvince,
    deliveryDistrict: orderData.deliveryDistrict,
    deliveryTehsil: orderData.deliveryTehsil,
    weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
    eggSize: orderData.eggSize,
    eggCategory: orderData.eggCategory,
    hasOwnVehicle: orderData.hasOwnVehicle,
    orderStatus: orderData.orderStatus,
    orderExpiresAt: orderData.orderExpiresAt,
    sellerFarms: orderData.sellerFarms || [],
    orderFarmId: orderData.farmId,
  }

  // Transform offer data to SellerOfferData
  const offer: SellerOfferData | null = orderData?.myOffer
    ? {
        id: orderData.myOffer.id,
        orderId: orderData.myOffer.orderId,
        farmId: orderData.myOffer.farmId,
        flockId: orderData.myOffer.flockId ?? null,
        flockName: orderData.myOffer.flockName ?? null,
        weightPerBirdKg: orderData.myOffer.weightPerBirdKg ?? null,
        pricePerUnit: orderData.myOffer.pricePerUnit,
        totalAmount: orderData.myOffer.totalAmount,
        offersTransport: orderData.myOffer.offersTransport,
        status: orderData.myOffer.status,
        offerAttemptNumber: orderData.myOffer.offerAttemptNumber,
        createdAt: orderData.myOffer.createdAt,
        expiresAt: orderData.myOffer.expiresAt,
        hasCounterOffer: orderData.myOffer.hasCounterOffer,
        counterPricePerUnit: orderData.myOffer.counterPricePerUnit,
        counterTotalAmount: orderData.myOffer.counterTotalAmount,
        counterTransportOffer: orderData.myOffer.counterTransportOffer,
        counterOfferCreatedAt: orderData.myOffer.counterOfferCreatedAt,
        counterOfferExpiresAt: orderData.myOffer.counterOfferExpiresAt,
        counterOfferAccepted: orderData.myOffer.counterOfferAccepted,
        offerResponseId: orderData.myOffer.offerResponseId,
      }
    : null

  return { order, offer, isLoading: false }
}

export function SellerNegotiationPanel() {
  const { t } = useTranslation("negotiation")
  const { toast } = useToast()
  const { locale } = useLocale()
  const { order, offer, isLoading } = useSellerNegotiationContext()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const utils = api.useUtils()
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId as string

  // Initialize mutation hook - must be called unconditionally (Rules of Hooks)
  const placeOfferMutation = api.seller.placeOffer.useMutation({
    onSuccess: async () => {
      // Refetch order and offer data
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        title: t("seller.toast.offerSubmitted"),
      })
    },
    onError: (error) => {
      // console.error("Failed to place offer:", error)
      toast({
        variant: "destructive",
        title: t("seller.toast.failedToPlaceOffer"),
        description:
          error.message || t("seller.toast.failedToPlaceOfferMessage"),
      })
    },
  })

  const withdrawOfferMutation = api.seller.withdrawOffer.useMutation({
    onSuccess: async () => {
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        title: t("seller.toast.offerWithdrawn"),
      })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("seller.toast.failedToWithdrawOffer"),
        description:
          error.message || t("seller.toast.failedToWithdrawOfferMessage"),
      })
    },
  })

  // Initialize mutations for counter offer actions - must be called before any early returns
  const acceptCounterOfferMutation = api.seller.acceptCounterOffer.useMutation({
    onSuccess: async () => {
      // Refetch order and offer data
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        title: t("seller.toast.counterOfferAccepted"),
      })
      // Redirect to order details page (preserve current locale)
      if (order) {
        window.location.href = `/${locale}/seller/orders/${order.orderId}`
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("seller.toast.failedToAcceptCounterOffer"),
        description:
          error.message || t("seller.toast.failedToAcceptCounterOfferMessage"),
      })
    },
  })

  const rejectCounterOfferMutation = api.seller.rejectCounterOffer.useMutation({
    onSuccess: async () => {
      // Refetch order and offer data
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        title: t("seller.toast.counterOfferRejected"),
      })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("seller.toast.failedToRejectCounterOffer"),
        description:
          error.message || t("seller.toast.failedToRejectCounterOfferMessage"),
      })
    },
  })

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-blue-600" />
        </div>
      </div>
    )
  }

  // Show error state (order not found)
  if (!order) {
    const orderDetailPath = `/${locale}/seller/orders/${orderId}`

    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("seller.panel.orderNotFound")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t("seller.panel.orderNotFoundMessage")}
          </p>
          <Button
            className="bg-orange-600 hover:bg-orange-700"
            onClick={() => {
              window.location.href = orderDetailPath
            }}
          >
            {t("seller.panel.viewDetailPage")}
          </Button>
        </CardContent>
      </Card>
    )
  }

  // Handle offer submission
  const handleOfferSubmit = async (offerData: {
    farmId: string
    flockId?: string
    weightPerBirdKg?: number
    pricePerUnit: number
    offersTransport: boolean
  }) => {
    if (!order) return

    setIsSubmitting(true)

    try {
      const totalAmount = offerData.pricePerUnit * order.quantity

      await placeOfferMutation.mutateAsync({
        orderId: order.orderId,
        farmId: offerData.farmId,
        flockId: offerData.flockId,
        weightPerBirdKg: offerData.weightPerBirdKg,
        pricePerUnit: offerData.pricePerUnit,
        totalAmount,
        offersTransport: offerData.offersTransport,
      })
    } catch (error) {
      // Error is handled by mutation onError
      // console.error("Offer submission error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle counter offer response
  const handleCounterResponse = async (action: "ACCEPT" | "REJECT") => {
    if (!offer || !offer.offerResponseId) {
      toast({
        variant: "destructive",
        title: t("seller.toast.error"),
        description: t("seller.toast.counterOfferMissing"),
      })
      return
    }

    setIsSubmitting(true)

    try {
      if (action === "ACCEPT") {
        await acceptCounterOfferMutation.mutateAsync({
          offerResponseId: offer.offerResponseId,
        })
      } else {
        await rejectCounterOfferMutation.mutateAsync({
          offerResponseId: offer.offerResponseId,
        })
      }
    } catch (error) {
      // Error is handled by mutation onError
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle offer withdrawal
  const handleWithdraw = async () => {
    if (!offer) return
    setIsSubmitting(true)
    try {
      await withdrawOfferMutation.mutateAsync({ offerId: offer.id })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Check if order is in a status that means negotiation is over
  // Negotiation is only active for ORDER_PENDING and ORDER_SCHEDULED
  const isNegotiationActive =
    order.orderStatus === $Enums.OrderStatus.ORDER_PENDING ||
    order.orderStatus === $Enums.OrderStatus.ORDER_SCHEDULED

  // Check if order has moved past negotiation stage (confirmed or later)
  const isOrderPastNegotiation = !isNegotiationActive

  // Check if the seller's offer was accepted
  // If order has moved past negotiation and has a farmId, check if it matches any of the seller's farms
  // This works even if the offer object is not available (since getMyOfferForOrder only returns pending/countered offers)
  const isSellerOfferAccepted =
    isOrderPastNegotiation &&
    order.orderFarmId &&
    order.sellerFarms.some((farm) => farm.id === order.orderFarmId)

  return (
    <div className="space-y-6">
      {/* Government Portals - Always visible at the top */}
      <GovernmentPortals closable />

      {/* <SimpleNegotiationHeader order={order} offer={offer} /> */}

      {isOrderPastNegotiation && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="flex size-10 items-center justify-center rounded-full bg-green-100">
                <svg
                  className="size-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-green-900">
                  {isSellerOfferAccepted
                    ? t("seller.panel.orderConfirmedMyOffer")
                    : t("seller.panel.orderConfirmedOther")}
                </h3>
                <p className="mt-1 text-sm text-green-800">
                  {isSellerOfferAccepted
                    ? t("seller.panel.orderConfirmedMyOfferMessage")
                    : t("seller.panel.orderConfirmedOtherMessage")}
                </p>
                {isSellerOfferAccepted && (
                  <div className="mt-4">
                    <Button
                      className="bg-green-600 text-white hover:bg-green-700"
                      onClick={() => {
                        window.location.href = `/${locale}/seller/orders/${order.orderId}`
                      }}
                    >
                      {t("seller.panel.viewDetail")}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Only show negotiation forms if order is still in negotiation stage */}
      {isNegotiationActive &&
        (() => {
          if (!offer) {
            // State 1: No offer yet - show offer placement form
            return (
              <SimpleOfferForm
                isSubmitting={isSubmitting}
                order={order}
                orderId={order.orderId}
                onSubmit={handleOfferSubmit}
              />
            )
          }

          if (offer.hasCounterOffer && !offer.counterOfferAccepted) {
            // State 2: Buyer's counter offer - show accept/reject
            // Check both hasCounterOffer flag and ensure it hasn't been accepted yet
            return (
              <SimpleCounterResponse
                isSubmitting={isSubmitting}
                offer={offer}
                order={order}
                onResponse={handleCounterResponse}
              />
            )
          }

          // State 3: Offer sent - show offer details with built-in confirm dialog
          return (
            <OfferSentDetails
              isWithdrawing={isSubmitting}
              offer={offer}
              order={order}
              onWithdraw={handleWithdraw}
            />
          )
        })()}
    </div>
  )
}

// function SimpleNegotiationHeader({ order, offer }: SimpleNegotiationHeaderProps) {

//   const getStatusInfo = () => {
//     if (!offer) {
//       return {
//         label: "Place Offer",
//         color: "bg-gray-100 text-gray-800"
//       }
//     }

//     if (offer.hasCounterOffer && offer.status === "OFFER_COUNTERED") {
//       return {
//         label: "Buyer's Counter Offer",
//         color: "bg-blue-100 text-blue-800"
//       }
//     }

//     return {
//       label: "Offer Sent",
//       color: "bg-yellow-100 text-yellow-800"
//     }
//   }

//   const statusInfo = getStatusInfo()

//   return (
//     <Card className="border-blue-200 bg-blue-50/30">
//       <CardHeader>
//         <CardTitle className="flex items-center justify-between">
//           <span>{statusInfo.label} - Order {order.orderId}</span>
//           <div className="flex items-center gap-2">
//             <Badge variant="outline" className={statusInfo.color}>
//               {statusInfo.label}
//             </Badge>
//             <Badge variant="outline">
//               {order.quantity} {order.unit} {order.productType}
//             </Badge>
//           </div>
//         </CardTitle>
//       </CardHeader>
//     </Card>
//   )
// }
