/**
 * Seller Order Utilities
 * Centralized utilities for seller order management
 */

import type { SellerOrderListItem } from "./sellerOrderTypes"

import {
  getOfferTimeRemaining,
  getSellerOfferBadgeClass,
  getSellerOfferStatusText,
  isOfferExpired,
  SellerOfferStatus,
} from "./offerUtils"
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
  isSellerOrderPendingWithOffers,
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
// OFFER-AWARE ORDER LIST TAG HELPERS
// ============================================

/**
 * Derive a seller-facing list tag for a pending order considering offer state.
 * Examples:
 * - Pending + My offer pending → "Offer Pending"
 * - Pending + Counter offer → "Counter Offer"
 * - Pending + Offer rejected → "Offer Rejected"
 * - Pending + No offer but offersCount>0 → "Competing Offers"
 * - Pending + No offers → "Pending"
 */
export function getSellerListTagForOrder(
  order: Pick<
    SellerOrderListItem,
    | "status"
    | "offersCount"
    | "myOfferStatus"
    | "hasCounterOffer"
    | "offerExpiresAt"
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

  // Only pending reaches here. Consider offer state.
  switch (order.myOfferStatus) {
    case "OFFER_SENT":
      return {
        label: "Offer Sent",
        className: "bg-blue-100 text-blue-800",
      }
    case "OFFER_COUNTERED":
      return {
        label: "🔥 Buyer's Counter Offer",
        className:
          "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold",
      }
    case "OFFER_PENDING": {
      // Urgency styling if offer about to expire
      const urgent = order.offerExpiresAt
        ? new Date(order.offerExpiresAt).getTime() - Date.now() <
          2 * 60 * 60 * 1000
        : false
      return {
        label: "Awaiting Response",
        className: urgent
          ? "ring-2 ring-red-300 bg-blue-100 text-blue-800"
          : "bg-blue-100 text-blue-800",
      }
    }
    case "OFFER_REJECTED":
      return {
        label: "Offer Not Selected",
        className: "bg-red-100 text-red-800",
      }
    case "OFFER_ACCEPTED":
      // If accepted while order still pending, show "Confirmed"
      return { label: "Confirmed", className: "bg-green-100 text-green-800" }
    case "OFFER_EXPIRED":
      return { label: "Offer Expired", className: "bg-gray-100 text-gray-600" }
    case "OFFER_WITHDRAWN":
      return {
        label: "Offer Withdrawn",
        className: "bg-gray-100 text-gray-600",
      }
    case "NO_OFFER":
    default:
      if (order.offersCount > 0) {
        // There are competing offers but I haven't offer
        return {
          label: "Competing Offers",
          className: "bg-amber-100 text-amber-800",
        }
      }
      return {
        label: "Available to Offer",
        className: "bg-gray-100 text-gray-800",
      }
  }
}

/**
 * Returns a concise secondary hint for list items about offer timers.
 */
export function getSellerListTagHint(
  order: Pick<
    SellerOrderListItem,
    "status" | "myOfferStatus" | "offerExpiresAt" | "expiresAt"
  >
): string | undefined {
  const isPending = order.status === SellerOrderStatus.ORDER_PENDING
  if (!isPending) return undefined

  if (
    order.myOfferStatus === "OFFER_PENDING" ||
    order.myOfferStatus === "OFFER_COUNTERED"
  ) {
    if (order.offerExpiresAt) {
      const diff = new Date(order.offerExpiresAt).getTime() - Date.now()
      if (diff <= 0) return "Offer expired"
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
// SELLER OFFER STATUS UTILITIES FOR ORDERS
// ============================================

export function getSellerOfferStatusBadgeClass(offerStatus: string): string {
  return getSellerOfferBadgeClass(offerStatus as SellerOfferStatus)
}

export function getSellerOfferStatusDisplayText(offerStatus: string): string {
  return getSellerOfferStatusText(offerStatus as SellerOfferStatus)
}

export function isSellerOfferActive(offerStatus: string): boolean {
  return (
    offerStatus === SellerOfferStatus.OFFER_SENT ||
    offerStatus === SellerOfferStatus.OFFER_PENDING ||
    offerStatus === SellerOfferStatus.OFFER_COUNTERED
  )
}

export function isSellerOfferSuccessful(offerStatus: string): boolean {
  return offerStatus === SellerOfferStatus.OFFER_ACCEPTED
}

export function isSellerOfferExpired(
  offerStatus: string,
  expiresAt?: string
): boolean {
  if (offerStatus === SellerOfferStatus.OFFER_EXPIRED) return true
  if (expiresAt && isOfferExpired(expiresAt)) return true
  return false
}

export function getSellerOfferTimeRemaining(expiresAt?: string) {
  if (!expiresAt) return { isExpired: true, timeRemainingText: "No expiry" }
  return getOfferTimeRemaining(expiresAt)
}

export function shouldShowSellerOfferStatus(offerStatus: string): boolean {
  return offerStatus !== SellerOfferStatus.NO_OFFER
}

export function getSellerOfferUrgencyClass(
  offerStatus: string,
  isUrgent: boolean
): string {
  if (
    isUrgent &&
    (offerStatus === SellerOfferStatus.OFFER_PENDING ||
      offerStatus === SellerOfferStatus.OFFER_COUNTERED)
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
      offersCount: order.offersCount,
      myOfferStatus: order.myOfferStatus,
      hasCounterOffer: order.hasCounterOffer,
      offerExpiresAt: order.offerExpiresAt,
      expiresAt: order.expiresAt,
      isRecurringOrder: order.isRecurringOrder,
      autoConfirmAt: order.autoConfirmAt,
    })
    const hint = getSellerListTagHint({
      status,
      myOfferStatus: order.myOfferStatus,
      offerExpiresAt: order.offerExpiresAt,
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
