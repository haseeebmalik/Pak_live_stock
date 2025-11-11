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
    // Only show if seller has a bid (is involved in the order)
    return order.hasMyBid && order.myBidStatus !== "NO_BID"
  }

  // Rule 2: For pending orders, only show if seller has placed a bid
  if (order.status === "ORDER_PENDING") {
    // Don't show if seller hasn't placed a bid
    if (!order.hasMyBid || order.myBidStatus === "NO_BID") {
      return false
    }

    // Don't show if seller's bid was rejected
    if (order.myBidStatus === "BID_REJECTED") {
      return false
    }

    // Don't show if seller's bid expired
    if (order.myBidStatus === "BID_EXPIRED") {
      return false
    }

    // Don't show if seller withdrew their bid
    if (order.myBidStatus === "BID_WITHDRAWN") {
      return false
    }

    // Don't show if order itself has expired
    if (order.expiresAt && new Date(order.expiresAt) <= now) {
      return false
    }

    // Don't show if seller's bid has expired (bid-level expiry)
    if (
      order.bidExpiresAt &&
      new Date(order.bidExpiresAt) <= now &&
      (order.myBidStatus === "BID_SENT" ||
        order.myBidStatus === "BID_PENDING" ||
        order.myBidStatus === "BID_COUNTERED")
    ) {
      return false
    }

    // Show pending orders where seller has active bids or counter offers
    switch (order.myBidStatus) {
      case "BID_SENT":
      case "BID_PENDING":
      case "BID_COUNTERED":
      case "BID_ACCEPTED":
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

/**
 * Get display status for seller orders with proper bid status handling
 */
export function getSellerOrderDisplayStatus(order: SellerOrderDisplayInput): {
  label: string
  className: string
  priority: number
} {
  // Handle different bid statuses for pending orders
  if (order.status === "ORDER_PENDING") {
    switch (order.myBidStatus) {
      case "BID_SENT":
      case "BID_PENDING":
        // Both BID_SENT and BID_PENDING should show as "Bid Sent"
        return {
          label: "Bid Sent",
          className: "bg-blue-100 text-blue-800",
          priority: 2,
        }
      case "BID_COUNTERED":
        return {
          label: "🔥 Buyer's Counter Offer",
          className:
            "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold",
          priority: 1,
        }
      case "BID_ACCEPTED":
        return {
          label: "Bid Accepted",
          className: "bg-green-100 text-green-800",
          priority: 1,
        }
      case "BID_REJECTED":
        // These orders should be filtered out, but if they get here, don't show "Pending"
        // Order with rejected bid should be filtered out
        return {
          label: "Bid Rejected",
          className: "bg-red-100 text-red-800",
          priority: 10,
        }
      default:
        // This should not happen since we filter out NO_BID and rejected orders
        // Unexpected bid status for pending order
        return {
          label: "Pending",
          className: "bg-gray-100 text-gray-800",
          priority: 10,
        }
    }
  }

  // Handle confirmed and other order statuses
  // Check for buyer transport statuses directly
  if (String(order.status) === "BUYER_ON_WAY") {
    return {
      label: "Buyer On The Way",
      className: "bg-indigo-100 text-indigo-800", // Same as ORDER_DISPATCHED
      priority: 3,
    }
  }

  if (String(order.status) === "BUYER_ARRIVED") {
    return {
      label: "Buyer Arrived",
      className: "bg-purple-100 text-purple-800", // Same as ORDER_ARRIVED
      priority: 4,
    }
  }

  const statusConfig = getSellerOrderStatusConfig(
    order.status as SellerOrderStatus
  )
  return {
    label: statusConfig.displayText,
    className: statusConfig.badgeClass,
    priority: statusConfig.priority,
  }
}
