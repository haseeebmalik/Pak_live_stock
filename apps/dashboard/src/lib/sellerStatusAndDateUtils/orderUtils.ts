/**
 * Seller Order Utilities
 * Centralized utilities for seller order management
 */

import type { SellerOrderListItem } from "./sellerOrderTypes"

import {
  getBidTimeRemaining,
  getSellerBidBadgeClass,
  getSellerBidStatusText,
  isBidExpired,
  SellerBidStatus,
} from "./bidUtils"
import {
  getSellerOrderDisplayStatus,
  shouldShowOrderInSellerList,
} from "./sellerOrderFilters"
import {
  getEffectiveSellerOrderStatus,
  getSellerOrderStatusConfig,
  SellerOrderStatus,
} from "./sellerOrderStatus"
// Import from types module
// Import from filters module
import { mockSellerOrders } from "../mock/sellerData"
// Re-export from status module
export {
  SellerOrderStatus,
  SELLER_ORDER_STATUS_CONFIG,
  getSellerOrderStatusConfig,
  getSellerOrderStatusText,
  getSellerOrderBadgeClass,
  getSellerOrderStatusIcon,
  getSellerOrderActivityPillColor,
  getSellerOrderStatusDescription,
  getEffectiveSellerOrderStatus,
  getEnhancedSellerOrderBadgeClass,
  isSellerOrderExpired,
  isSellerOrderPendingWithBids,
  shouldShowSellerPriceInfo,
  isSellerOrderCancellable,
} from "./sellerOrderStatus"

// Re-export from types module
export type {
  SellerOrderListItem,
  SellerOrderDisplayInput,
} from "./sellerOrderTypes"
export { SELLER_ORDER_STATUS_FILTER_OPTIONS } from "./sellerOrderTypes"

// Re-export from filters module
export {
  shouldShowOrderInSellerList,
  getSellerOrderDisplayStatus,
} from "./sellerOrderFilters"

// ============================================
// BID-AWARE ORDER LIST TAG HELPERS
// ============================================

/**
 * Derive a seller-facing list tag for a pending order considering bid state.
 * Examples:
 * - Pending + My bid pending → "Bid Pending"
 * - Pending + Counter offer → "Counter Offer"
 * - Pending + Bid rejected → "Bid Rejected"
 * - Pending + No bid but bidsCount>0 → "Competing Bids"
 * - Pending + No bids → "Pending"
 */
export function getSellerListTagForOrder(
  order: Pick<
    SellerOrderListItem,
    | "status"
    | "bidsCount"
    | "myBidStatus"
    | "hasCounterOffer"
    | "bidExpiresAt"
    | "expiresAt"
    | "isRecurringOrder"
    | "autoConfirmAt"
  >
): { label: string; className: string } {
  const effective = getEffectiveSellerOrderStatus(
    order.status as SellerOrderStatus,
    order.expiresAt,
    {
      isRecurringOrder: order.isRecurringOrder,
      autoConfirmAtIso: order.autoConfirmAt,
    }
  )

  // If order is no longer pending, mirror order status
  if (effective !== SellerOrderStatus.ORDER_PENDING) {
    const cfg = getSellerOrderStatusConfig(effective)
    return { label: cfg.displayText, className: cfg.badgeClass }
  }

  // Only pending reaches here. Consider bid state.
  switch (order.myBidStatus) {
    case "BID_SENT":
      return {
        label: "Bid Sent",
        className: "bg-blue-100 text-blue-800",
      }
    case "BID_COUNTERED":
      return {
        label: "🔥 Buyer's Counter Offer",
        className:
          "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold",
      }
    case "BID_PENDING": {
      // Urgency styling if bid about to expire
      const urgent = order.bidExpiresAt
        ? new Date(order.bidExpiresAt).getTime() - Date.now() <
          2 * 60 * 60 * 1000
        : false
      return {
        label: "Awaiting Response",
        className: urgent
          ? "ring-2 ring-red-300 bg-blue-100 text-blue-800"
          : "bg-blue-100 text-blue-800",
      }
    }
    case "BID_REJECTED":
      return { label: "Bid Not Selected", className: "bg-red-100 text-red-800" }
    case "BID_ACCEPTED":
      // If accepted while order still pending, show "Confirmed"
      return { label: "Confirmed", className: "bg-green-100 text-green-800" }
    case "BID_EXPIRED":
      return { label: "Bid Expired", className: "bg-gray-100 text-gray-600" }
    case "BID_WITHDRAWN":
      return { label: "Bid Withdrawn", className: "bg-gray-100 text-gray-600" }
    case "NO_BID":
    default:
      if (order.bidsCount > 0) {
        // There are competing bids but I haven't bid
        return {
          label: "Competing Bids",
          className: "bg-amber-100 text-amber-800",
        }
      }
      return {
        label: "Available to Bid",
        className: "bg-gray-100 text-gray-800",
      }
  }
}

/**
 * Returns a concise secondary hint for list items about bid timers.
 */
export function getSellerListTagHint(
  order: Pick<
    SellerOrderListItem,
    "status" | "myBidStatus" | "bidExpiresAt" | "expiresAt"
  >
): string | undefined {
  const isPending = order.status === SellerOrderStatus.ORDER_PENDING
  if (!isPending) return undefined

  if (
    order.myBidStatus === "BID_PENDING" ||
    order.myBidStatus === "BID_COUNTERED"
  ) {
    if (order.bidExpiresAt) {
      const diff = new Date(order.bidExpiresAt).getTime() - Date.now()
      if (diff <= 0) return "Bid expired"
      const hrs = Math.floor(diff / (1000 * 60 * 60))
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      return `${hrs > 0 ? `${hrs}h ` : ""}${mins}m left`
    }
    return undefined
  }

  if (order.expiresAt) {
    const diff = new Date(order.expiresAt).getTime() - Date.now()
    if (diff <= 0) return "Order expired"
    const hrs = Math.floor(diff / (1000 * 60 * 60))
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hrs > 0 ? `${hrs}h ` : ""}${mins}m to expire`
  }
  return undefined
}

// ============================================
// SELLER BID STATUS UTILITIES FOR ORDERS
// ============================================

export function getSellerBidStatusBadgeClass(bidStatus: string): string {
  return getSellerBidBadgeClass(bidStatus as SellerBidStatus)
}

export function getSellerBidStatusDisplayText(bidStatus: string): string {
  return getSellerBidStatusText(bidStatus as SellerBidStatus)
}

export function isSellerBidActive(bidStatus: string): boolean {
  return (
    bidStatus === SellerBidStatus.BID_SENT ||
    bidStatus === SellerBidStatus.BID_PENDING ||
    bidStatus === SellerBidStatus.BID_COUNTERED
  )
}

export function isSellerBidSuccessful(bidStatus: string): boolean {
  return bidStatus === SellerBidStatus.BID_ACCEPTED
}

export function isSellerBidExpired(
  bidStatus: string,
  expiresAt?: string
): boolean {
  if (bidStatus === SellerBidStatus.BID_EXPIRED) return true
  if (expiresAt && isBidExpired(expiresAt)) return true
  return false
}

export function getSellerBidTimeRemaining(expiresAt?: string) {
  if (!expiresAt) return { isExpired: true, timeRemainingText: "No expiry" }
  return getBidTimeRemaining(expiresAt)
}

export function shouldShowSellerBidStatus(bidStatus: string): boolean {
  return bidStatus !== SellerBidStatus.NO_BID
}

export function getSellerBidUrgencyClass(
  bidStatus: string,
  isUrgent: boolean
): string {
  if (
    isUrgent &&
    (bidStatus === SellerBidStatus.BID_PENDING ||
      bidStatus === SellerBidStatus.BID_COUNTERED)
  ) {
    return "ring-2 ring-red-300 bg-red-50"
  }
  return ""
}

// ============================================
// SELLER ORDERS UTILS
// ============================================

export function getSellerOrders(): SellerOrderListItem[] {
  return mockSellerOrders.map((order) => {
    const status = order.status as SellerOrderStatus
    const tag = getSellerListTagForOrder({
      status,
      bidsCount: order.bidsCount,
      myBidStatus: order.myBidStatus,
      hasCounterOffer: order.hasCounterOffer,
      bidExpiresAt: order.bidExpiresAt,
      expiresAt: order.expiresAt,
      isRecurringOrder: order.isRecurringOrder,
      autoConfirmAt: order.autoConfirmAt,
    })
    const hint = getSellerListTagHint({
      status,
      myBidStatus: order.myBidStatus,
      bidExpiresAt: order.bidExpiresAt,
      expiresAt: order.expiresAt,
    })

    return {
      ...order,
      status,
      listTagLabel: tag.label,
      listTagClass: tag.className,
      listTagHint: hint,
    }
  })
}

export function getActiveSellerOrders(): SellerOrderListItem[] {
  // Get all orders first
  const allOrders = getSellerOrders()

  // Apply comprehensive filtering
  const filteredOrders = allOrders.filter(shouldShowOrderInSellerList)

  // Sort by priority (urgent items first)
  const sortedOrders = filteredOrders.sort((a, b) => {
    const statusA = getSellerOrderDisplayStatus(a)
    const statusB = getSellerOrderDisplayStatus(b)

    // Sort by priority (lower number = higher priority)
    if (statusA.priority !== statusB.priority) {
      return statusA.priority - statusB.priority
    }

    // Secondary sort by creation date (newer first)
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  // Filtered orders for display
  return sortedOrders
}

export function getAllSellerOrders(): SellerOrderListItem[] {
  return getSellerOrders()
}
