/**
 * Seller Bid Utilities
 * Centralized utilities for seller bid management and status tracking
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
// SELLER BID STATUS ENUMS
// ============================================

export enum SellerBidStatus {
  NO_BID = "NO_BID",
  BID_SENT = "BID_SENT",
  BID_PENDING = "BID_PENDING",
  BID_ACCEPTED = "BID_ACCEPTED",
  BID_REJECTED = "BID_REJECTED",
  BID_COUNTERED = "BID_COUNTERED",
  BID_EXPIRED = "BID_EXPIRED",
  BID_WITHDRAWN = "BID_WITHDRAWN",
}

// ============================================
// SELLER BID STATUS CONFIGURATION
// ============================================

export const SELLER_BID_STATUS_CONFIG: Record<
  SellerBidStatus,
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
  [SellerBidStatus.NO_BID]: {
    badgeClass: "bg-gray-100 text-gray-600",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "No Bid Placed",
    priority: 7,
    icon: Clock,
    description: "You haven't placed a bid on this order yet",
  },
  [SellerBidStatus.BID_SENT]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Bid Sent",
    priority: 1,
    icon: Clock,
    description: "Your bid has been sent and is awaiting response",
    actionText: "Bid Sent",
  },
  [SellerBidStatus.BID_PENDING]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Awaiting Response",
    priority: 2,
    icon: Clock,
    description: "Your bid is waiting for buyer's decision",
    actionText: "Waiting for Buyer",
  },
  [SellerBidStatus.BID_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Confirmed",
    priority: 3,
    icon: CheckCircle,
    description:
      "Congratulations! Your bid was accepted and order is confirmed",
    actionText: "Order Confirmed",
  },
  [SellerBidStatus.BID_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Bid Not Selected",
    priority: 7,
    icon: XCircle,
    description: "Your bid was not chosen for this order",
    actionText: "Not Selected",
  },
  [SellerBidStatus.BID_COUNTERED]: {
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
  [SellerBidStatus.BID_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-600",
    textColor: "text-gray-500",
    backgroundColor: "bg-gray-50",
    displayText: "Bid Expired",
    priority: 6,
    icon: Timer,
    description: "Your bid expired without buyer response",
    actionText: "Expired",
  },
  [SellerBidStatus.BID_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-600",
    textColor: "text-gray-500",
    backgroundColor: "bg-gray-50",
    displayText: "Bid Withdrawn",
    priority: 5,
    icon: XCircle,
    description: "You withdrew your bid from this order",
    actionText: "Withdrawn",
  },
}

// ============================================
// SELLER BID UTILITIES
// ============================================

export function getSellerBidStatusConfig(status: SellerBidStatus) {
  return SELLER_BID_STATUS_CONFIG[status]
}

export function getSellerBidBadgeClass(status: SellerBidStatus): string {
  return SELLER_BID_STATUS_CONFIG[status].badgeClass
}

export function getSellerBidStatusText(status: SellerBidStatus): string {
  return SELLER_BID_STATUS_CONFIG[status].displayText
}

export function getSellerBidDescription(status: SellerBidStatus): string {
  return SELLER_BID_STATUS_CONFIG[status].description
}

export function getSellerBidActionText(status: SellerBidStatus): string {
  return SELLER_BID_STATUS_CONFIG[status].actionText || ""
}

export function getSellerBidIcon(status: SellerBidStatus): LucideIcon {
  return SELLER_BID_STATUS_CONFIG[status].icon
}

export function getSellerBidPriority(status: SellerBidStatus): number {
  return SELLER_BID_STATUS_CONFIG[status].priority
}

// ============================================
// SELLER BID STATUS LOGIC
// ============================================

export function isSellerBidActive(status: SellerBidStatus): boolean {
  return (
    status === SellerBidStatus.BID_SENT ||
    status === SellerBidStatus.BID_PENDING ||
    status === SellerBidStatus.BID_COUNTERED
  )
}

export function isSellerBidSuccessful(status: SellerBidStatus): boolean {
  return status === SellerBidStatus.BID_ACCEPTED
}

export function isSellerBidFinal(status: SellerBidStatus): boolean {
  return [
    SellerBidStatus.BID_ACCEPTED,
    SellerBidStatus.BID_REJECTED,
    SellerBidStatus.BID_EXPIRED,
    SellerBidStatus.BID_WITHDRAWN,
  ].includes(status)
}

export function canSellerWithdrawBid(status: SellerBidStatus): boolean {
  return (
    status === SellerBidStatus.BID_SENT ||
    status === SellerBidStatus.BID_PENDING
  )
}

export function canSellerRespondToCounter(status: SellerBidStatus): boolean {
  return status === SellerBidStatus.BID_COUNTERED
}

// ============================================
// SELLER BID EXPIRY UTILITIES
// ============================================

export function isBidExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date()
}

export function getBidTimeRemaining(expiresAt: string): {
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
// SELLER BID STATUS DETERMINATION
// ============================================

export function determineSellerBidStatus(
  bidStatus: $Enums.BidStatus,
  hasCounterOffer: boolean,
  isExpired: boolean
): SellerBidStatus {
  if (isExpired && bidStatus === "BID_PENDING") {
    return SellerBidStatus.BID_EXPIRED
  }

  switch (bidStatus) {
    case "BID_PENDING":
      return hasCounterOffer
        ? SellerBidStatus.BID_COUNTERED
        : SellerBidStatus.BID_PENDING
    case "BID_ACCEPTED":
      return SellerBidStatus.BID_ACCEPTED
    case "BID_REJECTED":
      return SellerBidStatus.BID_REJECTED
    case "BID_COUNTERED":
      return SellerBidStatus.BID_COUNTERED
    case "BID_WITHDRAWN":
      return SellerBidStatus.BID_WITHDRAWN
    case "BID_EXPIRED":
      return SellerBidStatus.BID_EXPIRED
    default:
      return SellerBidStatus.NO_BID
  }
}

// ============================================
// SELLER BID SORTING UTILITIES
// ============================================

// Removed unused: sortSellerBidsByPriority

// Removed unused: getSellerBidStatusSummary

// ============================================
// SELLER ORDER FILTERING UTILITIES
// ============================================

/**
 * Determines if an order should be shown in the seller dashboard
 * Based on bid status and order expiry rules
 */
// Removed unused: shouldShowOrderInSellerDashboard

/**
 * Filters orders for seller dashboard display
 * Removes expired orders, rejected bids, and expired bids
 */
// Removed unused: filterOrdersForSellerDashboard

/**
 * Gets orders that require seller attention (pending bids, counter offers)
 */
// Removed unused: getOrdersRequiringSellerAttention

/**
 * Gets successful orders (accepted bids)
 */
// Removed unused: getSuccessfulSellerOrders
