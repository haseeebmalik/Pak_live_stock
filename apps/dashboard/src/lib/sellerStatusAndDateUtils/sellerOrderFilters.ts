/**
 * Seller Order Filtering Logic
 * Business rules for order visibility and filtering
 */

import type { SellerOrderStatus } from "./sellerOrderStatus"
import type {
  SellerOrderDisplayInput,
  SellerOrderListItem,
} from "./sellerOrderTypes"

import {
  getSellerOrderStatusConfig,
  isSellerOrderTrulyExpired,
} from "./sellerOrderStatus"

/**
 * Comprehensive order filtering function for seller dashboard
 * Implements all business rules for order visibility
 */
export function shouldShowOrderInSellerList(
  order: SellerOrderListItem
): boolean {
  const now = new Date()

  // Rule 1: Always show confirmed, dispatched, delivered, arrived orders where seller is involved
  // Also include buyer transport statuses (BUYER_ON_WAY, BUYER_ARRIVED)
  if (
    order.status === "ORDER_CONFIRMED" ||
    order.status === "ORDER_DISPATCHED" ||
    order.status === "ORDER_DELIVERED" ||
    order.status === "ORDER_ARRIVED" ||
    String(order.status) === "BUYER_ON_WAY" ||
    String(order.status) === "BUYER_ARRIVED"
  ) {
    // Only show if seller has a offer (is involved in the order)
    return order.hasMyOffer && order.myOfferStatus !== "NO_OFFER"
  }

  // Rule 2: For pending orders, only show if seller has placed a offer
  if (order.status === "ORDER_PENDING") {
    // Don't show if seller hasn't placed a offer
    if (!order.hasMyOffer || order.myOfferStatus === "NO_OFFER") {
      return false
    }

    // Don't show if seller's offer was rejected
    if (order.myOfferStatus === "OFFER_REJECTED") {
      return false
    }

    // Don't show if seller's offer expired
    if (order.myOfferStatus === "OFFER_EXPIRED") {
      return false
    }

    // Don't show if seller withdrew their offer
    if (order.myOfferStatus === "OFFER_WITHDRAWN") {
      return false
    }

    // Don't show if order itself has expired
    if (order.expiresAt && new Date(order.expiresAt) <= now) {
      return false
    }

    // Don't show if seller's offer has expired (offer-level expiry)
    if (
      order.offerExpiresAt &&
      new Date(order.offerExpiresAt) <= now &&
      (order.myOfferStatus === "OFFER_SENT" ||
        order.myOfferStatus === "OFFER_PENDING" ||
        order.myOfferStatus === "OFFER_COUNTERED")
    ) {
      return false
    }

    // Show pending orders where seller has active offers or counter offers
    switch (order.myOfferStatus) {
      case "OFFER_SENT":
      case "OFFER_PENDING":
      case "OFFER_COUNTERED":
      case "OFFER_ACCEPTED":
        return true
      default:
        return false
    }
  }

  // Rule 3: Don't show cancelled, truly expired, or scheduled orders
  if (
    order.status === "ORDER_CANCELLED" ||
    order.status === "ORDER_SCHEDULED"
  ) {
    return false
  }

  // Check if order is truly expired (considering both status and expiresAt date)
  if (
    isSellerOrderTrulyExpired(
      order.status as SellerOrderStatus,
      order.expiresAt
    )
  ) {
    return false
  }

  // Default: don't show other statuses
  return false
}

/** Label key for i18n; use with t(`sellerOrderListItem.status.${labelKey}`) */
export type SellerOrderDisplayStatusLabelKey =
  | "OFFER_SENT"
  | "OFFER_COUNTERED"
  | "OFFER_ACCEPTED"
  | "OFFER_REJECTED"
  | "PENDING"
  | "BUYER_ON_WAY"
  | "BUYER_ARRIVED"
  | "ORDER_PENDING"
  | "ORDER_EXPIRED"
  | "ORDER_CONFIRMED"
  | "ORDER_DISPATCHED"
  | "ORDER_ARRIVED"
  | "ORDER_DELIVERED"
  | "ORDER_CANCELLED"
  | "ORDER_SCHEDULED"

/**
 * Get display status for seller orders with proper offer status handling
 */
export function getSellerOrderDisplayStatus(order: SellerOrderDisplayInput): {
  label: string
  labelKey: SellerOrderDisplayStatusLabelKey
  className: string
  priority: number
} {
  // Handle different offer statuses for pending orders
  if (order.status === "ORDER_PENDING") {
    switch (order.myOfferStatus) {
      case "OFFER_SENT":
      case "OFFER_PENDING":
        // Both OFFER_SENT and OFFER_PENDING should show as "Offer Sent"
        return {
          label: "Offer Sent",
          labelKey: "OFFER_SENT",
          className: "bg-blue-100 text-blue-800",
          priority: 2,
        }
      case "OFFER_COUNTERED":
        return {
          label: "🔥 Buyer's Counter Offer",
          labelKey: "OFFER_COUNTERED",
          className:
            "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold",
          priority: 1,
        }
      case "OFFER_ACCEPTED":
        return {
          label: "Offer Accepted",
          labelKey: "OFFER_ACCEPTED",
          className: "bg-green-100 text-green-800",
          priority: 1,
        }
      case "OFFER_REJECTED":
        // These orders should be filtered out, but if they get here, don't show "Pending"
        // Order with rejected offer should be filtered out
        return {
          label: "Offer Rejected",
          labelKey: "OFFER_REJECTED",
          className: "bg-red-100 text-red-800",
          priority: 10,
        }
      default:
        // This should not happen since we filter out NO_OFFER and rejected orders
        // Unexpected offer status for pending order
        return {
          label: "Pending",
          labelKey: "PENDING",
          className: "bg-gray-100 text-gray-800",
          priority: 10,
        }
    }
  }

  // Handle confirmed and other order statuses
  // Check for buyer transport statuses directly
  if (String(order.status) === "BUYER_ON_WAY") {
    return {
      label: "Buyer On Way",
      labelKey: "BUYER_ON_WAY",
      className: "bg-indigo-100 text-indigo-800", // Same as ORDER_DISPATCHED
      priority: 3,
    }
  }

  if (String(order.status) === "BUYER_ARRIVED") {
    return {
      label: "Buyer Arrived",
      labelKey: "BUYER_ARRIVED",
      className: "bg-purple-100 text-purple-800", // Same as ORDER_ARRIVED
      priority: 4,
    }
  }

  const statusConfig = getSellerOrderStatusConfig(
    order.status as SellerOrderStatus
  )
  return {
    label: statusConfig.displayText,
    labelKey: order.status as SellerOrderDisplayStatusLabelKey,
    className: statusConfig.badgeClass,
    priority: statusConfig.priority,
  }
}
