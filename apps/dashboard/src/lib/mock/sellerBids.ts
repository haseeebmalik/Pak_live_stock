/**
 * Mock data for seller bids and bid management
 * Provides comprehensive test data for seller bid scenarios
 */

import type { SellerBidData } from "../sellerStatusAndDateUtils/negotiationUtils"
import type { $Enums } from "@package/db"

import { addDays, MOCK_ANCHOR_DATE } from "./time"
import {
  determineSellerBidStatus,
  isBidExpired,
  SellerBidStatus,
} from "../sellerStatusAndDateUtils/bidUtils"

// ============================================
// SELLER BID TYPES
// ============================================

export type SellerBid = {
  id: string
  orderId: string
  farmId: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber: number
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
    deliveryAddress: string
    buyerName: string
    buyerPhone: string
    buyerLocation: string
    expiresAt?: string
  }

  // Calculated fields
  myBidStatus: SellerBidStatus
  timeRemaining: {
    isExpired: boolean
    hoursRemaining: number
    minutesRemaining: number
    timeRemainingText: string
  }
  isUrgent: boolean
  potentialEarnings: string
}

export type SellerBidSummary = {
  totalBids: number
  activeBids: number
  acceptedBids: number
  pendingBids: number
  counteredBids: number
  totalPotentialEarnings: number
  averageBidAmount: number
}

// ============================================
// MOCK SELLER BID DATA
// ============================================

const MOCK_SELLER_BIDS: SellerBid[] = [
  // Test Case 3: Order with PENDING BID (waiting for buyer response)
  {
    id: "bid_test_003",
    orderId: "seller_test_003",
    farmId: "farm_001",
    pricePerUnit: 115,
    totalAmount: 3450,
    offersTransport: true,
    status: "BID_COUNTERED" as $Enums.BidStatus,
    bidAttemptNumber: 1,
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
      deliveryAddress: "789 Pending Avenue, Islamabad",
      buyerName: "Hassan",
      buyerPhone: "+92-333-3333333",
      buyerLocation: "Islamabad",
      expiresAt: addDays(MOCK_ANCHOR_DATE, 2).toISOString(),
    },
    myBidStatus: SellerBidStatus.BID_PENDING,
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
// SELLER BID FUNCTIONS
// ============================================

export function getSellerBidForOrder(orderId: string): SellerBidData | null {
  const bid = MOCK_SELLER_BIDS.find((b) => b.orderId === orderId)
  if (!bid) return null

  return {
    id: bid.id,
    orderId: bid.orderId,
    farmId: bid.farmId,
    pricePerUnit: bid.pricePerUnit,
    totalAmount: bid.totalAmount,
    offersTransport: bid.offersTransport,
    status: bid.status,
    bidAttemptNumber: bid.bidAttemptNumber,
    createdAt: bid.createdAt,
    expiresAt: bid.expiresAt,
    hasCounterOffer: bid.hasCounterOffer,
    counterPricePerUnit: bid.counterPricePerUnit,
    counterTotalAmount: bid.counterTotalAmount,
    counterTransportOffer: bid.counterTransportOffer,
    counterOfferCreatedAt: bid.counterOfferExpiresAt
      ? addDays(new Date(bid.counterOfferExpiresAt), -1).toISOString()
      : undefined,
    counterOfferExpiresAt: bid.counterOfferExpiresAt,
    counterOfferAccepted: false,
  }
}

export function getAllSellerBids(): SellerBid[] {
  return MOCK_SELLER_BIDS.map((bid) => ({
    ...bid,
    myBidStatus: determineSellerBidStatus(
      bid.status,
      bid.hasCounterOffer,
      isBidExpired(bid.expiresAt, bid.createdAt)
    ),
  }))
}

export function getSellerBidSummary(): SellerBidSummary {
  const bids = getAllSellerBids()

  return {
    totalBids: bids.length,
    activeBids: bids.filter(
      (b) =>
        b.myBidStatus === SellerBidStatus.BID_PENDING ||
        b.myBidStatus === SellerBidStatus.BID_COUNTERED
    ).length,
    acceptedBids: bids.filter(
      (b) => b.myBidStatus === SellerBidStatus.BID_ACCEPTED
    ).length,
    pendingBids: bids.filter(
      (b) => b.myBidStatus === SellerBidStatus.BID_PENDING
    ).length,
    counteredBids: bids.filter(
      (b) => b.myBidStatus === SellerBidStatus.BID_COUNTERED
    ).length,
    totalPotentialEarnings: bids.reduce((sum, bid) => sum + bid.totalAmount, 0),
    averageBidAmount:
      bids.length > 0
        ? bids.reduce((sum, bid) => sum + bid.totalAmount, 0) / bids.length
        : 0,
  }
}

export function getSellerBidsByStatus(status: SellerBidStatus): SellerBid[] {
  return getAllSellerBids().filter((bid) => bid.myBidStatus === status)
}

export function getUrgentSellerBids(): SellerBid[] {
  return getAllSellerBids().filter((bid) => bid.isUrgent)
}
