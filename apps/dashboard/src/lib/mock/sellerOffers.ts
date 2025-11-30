/**
 * Mock data for seller offers and offer management
 * Provides comprehensive test data for seller offer scenarios
 */

import type { SellerOfferData } from "../sellerStatusAndDateUtils/negotiationUtils"
import type { $Enums } from "@package/db"

import { addDays, MOCK_ANCHOR_DATE } from "./time"
import {
  determineSellerOfferStatus,
  isOfferExpired,
  SellerOfferStatus,
} from "../sellerStatusAndDateUtils/offerUtils"

// ============================================
// SELLER OFFER TYPES
// ============================================

export type SellerOffer = {
  id: string
  orderId: string
  farmId: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  offerAttemptNumber: number
  createdAt: string
  expiresAt: string
  hasCounterOffer: boolean
  counterPricePerUnit?: number
  counterTotalAmount?: number
  counterTransportOffer?: boolean
  counterOfferExpiresAt?: string

  // Related order data
  order: {
    id: string
    productType: $Enums.FarmType
    subtype: string
    quantity: string
    totalAmount: string
    status: $Enums.OrderStatus
    deliveryDate: string
    deliveryTimeSlot: {
      startTime: string
      endTime: string
      timezone: string
    }
    deliveryLocation: string
    buyerName: string
    buyerPhone: string
    buyerLocation: string
    expiresAt?: string
  }

  // Calculated fields
  myOfferStatus: SellerOfferStatus
  timeRemaining: {
    isExpired: boolean
    hoursRemaining: number
    minutesRemaining: number
    timeRemainingText: string
  }
  isUrgent: boolean
  potentialEarnings: string
}

export type SellerOfferSummary = {
  totalOffers: number
  activeOffers: number
  acceptedOffers: number
  pendingOffers: number
  counteredOffers: number
  totalPotentialEarnings: number
  averageOfferAmount: number
}

// ============================================
// MOCK SELLER OFFER DATA
// ============================================

const MOCK_SELLER_OFFERS: SellerOffer[] = [
  // Test Case 3: Order with PENDING OFFER (waiting for buyer response)
  {
    id: "offer_test_003",
    orderId: "seller_test_003",
    farmId: "farm_001",
    pricePerUnit: 115,
    totalAmount: 3450,
    offersTransport: true,
    status: "OFFER_COUNTERED" as $Enums.OfferStatus,
    offerAttemptNumber: 1,
    createdAt: addDays(MOCK_ANCHOR_DATE, -1).toISOString(),
    expiresAt: addDays(MOCK_ANCHOR_DATE, 1.5).toISOString(),
    hasCounterOffer: true,
    counterPricePerUnit: 105,
    counterTotalAmount: 3150,
    counterTransportOffer: false,
    counterOfferExpiresAt: addDays(MOCK_ANCHOR_DATE, 1.5).toISOString(),
    order: {
      id: "seller_test_003",
      productType: "MILK" as $Enums.FarmType,
      subtype: "Buffalo Milk",
      quantity: "30 liters",
      totalAmount: "PKR 3,300",
      status: "ORDER_PENDING" as $Enums.OrderStatus,
      deliveryDate: addDays(MOCK_ANCHOR_DATE, 4).toISOString(),
      deliveryTimeSlot: {
        startTime: "05:00",
        endTime: "07:00",
        timezone: "PKT",
      },
      deliveryLocation: "789 Pending Avenue, Islamabad",
      buyerName: "Hassan",
      buyerPhone: "+92-333-3333333",
      buyerLocation: "Islamabad",
      expiresAt: addDays(MOCK_ANCHOR_DATE, 2).toISOString(),
    },
    myOfferStatus: SellerOfferStatus.OFFER_PENDING,
    timeRemaining: {
      isExpired: false,
      hoursRemaining: 36,
      minutesRemaining: 0,
      timeRemainingText: "1 day 12 hours",
    },
    isUrgent: false,
    potentialEarnings: "PKR 1,035",
  },
]

// ============================================
// SELLER OFFER FUNCTIONS
// ============================================

export function getSellerOfferForOrder(
  orderId: string
): SellerOfferData | null {
  const offer = MOCK_SELLER_OFFERS.find((b) => b.orderId === orderId)
  if (!offer) return null

  return {
    id: offer.id,
    orderId: offer.orderId,
    farmId: offer.farmId,
    pricePerUnit: offer.pricePerUnit,
    totalAmount: offer.totalAmount,
    offersTransport: offer.offersTransport,
    status: offer.status,
    offerAttemptNumber: offer.offerAttemptNumber,
    createdAt: offer.createdAt,
    expiresAt: offer.expiresAt,
    hasCounterOffer: offer.hasCounterOffer,
    counterPricePerUnit: offer.counterPricePerUnit,
    counterTotalAmount: offer.counterTotalAmount,
    counterTransportOffer: offer.counterTransportOffer,
    counterOfferCreatedAt: offer.counterOfferExpiresAt
      ? addDays(new Date(offer.counterOfferExpiresAt), -1).toISOString()
      : undefined,
    counterOfferExpiresAt: offer.counterOfferExpiresAt,
    counterOfferAccepted: false,
  }
}

export function getAllSellerOffers(): SellerOffer[] {
  return MOCK_SELLER_OFFERS.map((offer) => ({
    ...offer,
    myOfferStatus: determineSellerOfferStatus(
      offer.status,
      offer.hasCounterOffer,
      isOfferExpired(offer.expiresAt)
    ),
  }))
}

export function getSellerOfferSummary(): SellerOfferSummary {
  const offers = getAllSellerOffers()

  return {
    totalOffers: offers.length,
    activeOffers: offers.filter(
      (b) =>
        b.myOfferStatus === SellerOfferStatus.OFFER_PENDING ||
        b.myOfferStatus === SellerOfferStatus.OFFER_COUNTERED
    ).length,
    acceptedOffers: offers.filter(
      (b) => b.myOfferStatus === SellerOfferStatus.OFFER_ACCEPTED
    ).length,
    pendingOffers: offers.filter(
      (b) => b.myOfferStatus === SellerOfferStatus.OFFER_PENDING
    ).length,
    counteredOffers: offers.filter(
      (b) => b.myOfferStatus === SellerOfferStatus.OFFER_COUNTERED
    ).length,
    totalPotentialEarnings: offers.reduce(
      (sum, offer) => sum + offer.totalAmount,
      0
    ),
    averageOfferAmount:
      offers.length > 0
        ? offers.reduce((sum, offer) => sum + offer.totalAmount, 0) /
          offers.length
        : 0,
  }
}

export function getSellerOffersByStatus(
  status: SellerOfferStatus
): SellerOffer[] {
  return getAllSellerOffers().filter((offer) => offer.myOfferStatus === status)
}

export function getUrgentSellerOffers(): SellerOffer[] {
  return getAllSellerOffers().filter((offer) => offer.isUrgent)
}
