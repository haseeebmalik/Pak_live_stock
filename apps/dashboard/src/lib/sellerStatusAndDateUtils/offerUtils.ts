/**
 * Seller Offer Utilities
 * Centralized utilities for seller offer management and status tracking
 */

import {
  CheckCircle,
  Clock,
  type LucideIcon,
  MessageSquare,
  Timer,
  XCircle,
} from "lucide-react"

import type { $Enums } from "@package/db"

// ============================================
// SELLER OFFER STATUS ENUMS
// ============================================

export enum SellerOfferStatus {
  NO_OFFER = "NO_OFFER",
  OFFER_SENT = "OFFER_SENT",
  OFFER_PENDING = "OFFER_PENDING",
  OFFER_ACCEPTED = "OFFER_ACCEPTED",
  OFFER_REJECTED = "OFFER_REJECTED",
  OFFER_COUNTERED = "OFFER_COUNTERED",
  OFFER_EXPIRED = "OFFER_EXPIRED",
  OFFER_WITHDRAWN = "OFFER_WITHDRAWN",
}

// ============================================
// SELLER OFFER STATUS CONFIGURATION
// ============================================

export const SELLER_OFFER_STATUS_CONFIG: Record<
  SellerOfferStatus,
  {
    badgeClass: string
    textColor: string
    backgroundColor: string
    displayText: string
    priority: number // Lower number = higher priority for sorting
    icon: LucideIcon
    description: string
    actionText?: string
  }
> = {
  [SellerOfferStatus.NO_OFFER]: {
    badgeClass: "bg-gray-100 text-gray-600",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "No Offer Placed",
    priority: 7,
    icon: Clock,
    description: "You haven't placed an offer on this order yet",
  },
  [SellerOfferStatus.OFFER_SENT]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Offer Sent",
    priority: 1,
    icon: Clock,
    description: "Your offer has been sent and is awaiting response",
    actionText: "Offer Sent",
  },
  [SellerOfferStatus.OFFER_PENDING]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Awaiting Response",
    priority: 2,
    icon: Clock,
    description: "Your offer is waiting for buyer's decision",
    actionText: "Waiting for Buyer",
  },
  [SellerOfferStatus.OFFER_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Confirmed",
    priority: 3,
    icon: CheckCircle,
    description:
      "Congratulations! Your offer was accepted and order is confirmed",
    actionText: "Order Confirmed",
  },
  [SellerOfferStatus.OFFER_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Offer Not Selected",
    priority: 7,
    icon: XCircle,
    description: "Your offer was not chosen for this order",
    actionText: "Not Selected",
  },
  [SellerOfferStatus.OFFER_COUNTERED]: {
    badgeClass:
      "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "🔥 Buyer's Counter Offer",
    priority: 1, // Higher priority to show first
    icon: MessageSquare,
    description:
      "Buyer has made a counter offer - review and respond immediately!",
    actionText: "Review Counter Offer Now",
  },
  [SellerOfferStatus.OFFER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-600",
    textColor: "text-gray-500",
    backgroundColor: "bg-gray-50",
    displayText: "Offer Expired",
    priority: 6,
    icon: Timer,
    description: "Your offer expired without buyer response",
    actionText: "Expired",
  },
  [SellerOfferStatus.OFFER_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-600",
    textColor: "text-gray-500",
    backgroundColor: "bg-gray-50",
    displayText: "Offer Withdrawn",
    priority: 5,
    icon: XCircle,
    description: "You withdrew your offer from this order",
    actionText: "Withdrawn",
  },
}

// ============================================
// SELLER OFFER UTILITIES
// ============================================

export function getSellerOfferStatusConfig(status: SellerOfferStatus) {
  return SELLER_OFFER_STATUS_CONFIG[status]
}

export function getSellerOfferBadgeClass(status: SellerOfferStatus): string {
  return SELLER_OFFER_STATUS_CONFIG[status].badgeClass
}

export function getSellerOfferStatusText(status: SellerOfferStatus): string {
  return SELLER_OFFER_STATUS_CONFIG[status].displayText
}

export function getSellerOfferDescription(status: SellerOfferStatus): string {
  return SELLER_OFFER_STATUS_CONFIG[status].description
}

export function getSellerOfferActionText(status: SellerOfferStatus): string {
  return SELLER_OFFER_STATUS_CONFIG[status].actionText || ""
}

export function getSellerOfferIcon(status: SellerOfferStatus): LucideIcon {
  return SELLER_OFFER_STATUS_CONFIG[status].icon
}

export function getSellerOfferPriority(status: SellerOfferStatus): number {
  return SELLER_OFFER_STATUS_CONFIG[status].priority
}

// ============================================
// SELLER OFFER STATUS LOGIC
// ============================================

export function isSellerOfferActive(status: SellerOfferStatus): boolean {
  return (
    status === SellerOfferStatus.OFFER_SENT ||
    status === SellerOfferStatus.OFFER_PENDING ||
    status === SellerOfferStatus.OFFER_COUNTERED
  )
}

export function isSellerOfferSuccessful(status: SellerOfferStatus): boolean {
  return status === SellerOfferStatus.OFFER_ACCEPTED
}

export function isSellerOfferFinal(status: SellerOfferStatus): boolean {
  return [
    SellerOfferStatus.OFFER_ACCEPTED,
    SellerOfferStatus.OFFER_REJECTED,
    SellerOfferStatus.OFFER_EXPIRED,
    SellerOfferStatus.OFFER_WITHDRAWN,
  ].includes(status)
}

export function canSellerWithdrawOffer(status: SellerOfferStatus): boolean {
  return (
    status === SellerOfferStatus.OFFER_SENT ||
    status === SellerOfferStatus.OFFER_PENDING
  )
}

export function canSellerRespondToCounter(status: SellerOfferStatus): boolean {
  return status === SellerOfferStatus.OFFER_COUNTERED
}

// ============================================
// SELLER OFFER EXPIRY UTILITIES
// ============================================

export function isOfferExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date()
}

export function getOfferTimeRemaining(expiresAt: string): {
  isExpired: boolean
  hoursRemaining: number
  minutesRemaining: number
  timeRemainingText: string
} {
  const now = new Date()
  const expiry = new Date(expiresAt)
  const diffMs = expiry.getTime() - now.getTime()

  const isExpired = diffMs <= 0
  const hoursRemaining = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)))
  const minutesRemaining = Math.max(
    0,
    Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
  )

  let timeRemainingText = "Expired"
  if (!isExpired) {
    if (hoursRemaining > 0) {
      timeRemainingText = `${hoursRemaining}h ${minutesRemaining}m`
    } else {
      timeRemainingText = `${minutesRemaining}m`
    }
  }

  return {
    isExpired,
    hoursRemaining,
    minutesRemaining,
    timeRemainingText,
  }
}

// ============================================
// SELLER OFFER STATUS DETERMINATION
// ============================================

export function determineSellerOfferStatus(
  offerStatus: $Enums.OfferStatus,
  hasCounterOffer: boolean,
  isExpired: boolean
): SellerOfferStatus {
  if (isExpired && offerStatus === "OFFER_PENDING") {
    return SellerOfferStatus.OFFER_EXPIRED
  }

  switch (offerStatus) {
    case "OFFER_PENDING":
      return hasCounterOffer
        ? SellerOfferStatus.OFFER_COUNTERED
        : SellerOfferStatus.OFFER_PENDING
    case "OFFER_ACCEPTED":
      return SellerOfferStatus.OFFER_ACCEPTED
    case "OFFER_REJECTED":
      return SellerOfferStatus.OFFER_REJECTED
    case "OFFER_COUNTERED":
      return SellerOfferStatus.OFFER_COUNTERED
    case "OFFER_WITHDRAWN":
      return SellerOfferStatus.OFFER_WITHDRAWN
    case "OFFER_EXPIRED":
      return SellerOfferStatus.OFFER_EXPIRED
    default:
      return SellerOfferStatus.NO_OFFER
  }
}

// ============================================
// SELLER OFFER SORTING UTILITIES
// ============================================

// Removed unused: sortSellerOffersByPriority

// Removed unused: getSellerOfferStatusSummary

// ============================================
// SELLER ORDER FILTERING UTILITIES
// ============================================

/**
 * Determines if an order should be shown in the seller dashboard
 * Based on offer status and order expiry rules
 */
// Removed unused: shouldShowOrderInSellerDashboard

/**
 * Filters orders for seller dashboard display
 * Removes expired orders, rejected offers, and expired offers
 */
// Removed unused: filterOrdersForSellerDashboard

/**
 * Gets orders that require seller attention (pending offers, counter offers)
 */
// Removed unused: getOrdersRequiringSellerAttention

/**
 * Gets successful orders (accepted offers)
 */
// Removed unused: getSuccessfulSellerOrders
