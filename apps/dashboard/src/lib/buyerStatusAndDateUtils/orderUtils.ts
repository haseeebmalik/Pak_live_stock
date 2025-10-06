import { OrderStatus } from "@package/db"
import {
  Calendar,
  CheckCircle,
  CheckCircle2,
  Clock,
  type LucideIcon,
  Package,
  Timer,
  Truck,
  XCircle,
} from "lucide-react"

// Import date/time utilities
import { getExpirationBannerText } from "./dateTimeUtils"

// Order Status Configuration
export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  {
    badgeClass: string
    textColor: string
    backgroundColor: string
    displayText: string
    priority: number // Lower number = higher priority for sorting
    icon: LucideIcon
    description: string
  }
> = {
  [OrderStatus.ORDER_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Order placed, awaiting bids or confirmation",
  },
  [OrderStatus.ORDER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Order expired - no bids received in time",
  },
  [OrderStatus.ORDER_CONFIRMED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Confirmed",
    priority: 2,
    icon: CheckCircle,
    description: "Order confirmed, preparing for dispatch",
  },
  [OrderStatus.ORDER_DISPATCHED]: {
    badgeClass: "bg-indigo-100 text-indigo-800",
    textColor: "text-indigo-600",
    backgroundColor: "bg-indigo-50",
    displayText: "Dispatched",
    priority: 3,
    icon: Truck,
    description: "Order dispatched for delivery",
  },
  [OrderStatus.ORDER_ARRIVED]: {
    badgeClass: "bg-purple-100 text-purple-800",
    textColor: "text-purple-600",
    backgroundColor: "bg-purple-50",
    displayText: "Arrived",
    priority: 4,
    icon: Package,
    description: "Order arrived at destination",
  },
  [OrderStatus.ORDER_DELIVERED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Delivered",
    priority: 5,
    icon: CheckCircle2,
    description: "Order delivered successfully",
  },
  [OrderStatus.ORDER_CANCELLED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Cancelled",
    priority: 7,
    icon: XCircle,
    description: "Order cancelled",
  },
  [OrderStatus.ORDER_SCHEDULED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Scheduled",
    priority: 8,
    icon: Calendar,
    description: "Order scheduled for delivery",
  },
}

// Utility functions
export function getOrderStatusConfig(status: OrderStatus) {
  return ORDER_STATUS_CONFIG[status]
}

// Enhanced status text functions
export function getOrderStatusText(status: OrderStatus): string {
  return getOrderStatusConfig(status).displayText
}

// Badge class functions with enhanced context
export function getOrderBadgeClass(
  status: OrderStatus,
  bidsCount?: number
): string {
  if (status === OrderStatus.ORDER_PENDING) {
    if (bidsCount && bidsCount > 0) {
      return "bg-orange-100 text-orange-800"
    }
    return "bg-gray-100 text-gray-800"
  }
  return getOrderStatusConfig(status).badgeClass
}

// Icon functions
export function getOrderStatusIcon(status: OrderStatus): LucideIcon {
  return getOrderStatusConfig(status).icon
}

// Background color functions for activity pills and highlights
export function getOrderActivityPillColor(status: OrderStatus): string {
  const config = getOrderStatusConfig(status)
  return `${config.textColor} ${config.backgroundColor}`
}

// Description functions
export function getOrderStatusDescription(status: OrderStatus): string {
  return getOrderStatusConfig(status).description
}

// Filter options for status dropdowns
export const ORDER_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: OrderStatus.ORDER_PENDING, label: "Pending" },
  { value: OrderStatus.ORDER_CONFIRMED, label: "Confirmed" },
  { value: OrderStatus.ORDER_DISPATCHED, label: "Dispatched" },
  { value: OrderStatus.ORDER_ARRIVED, label: "Arrived" },
  { value: OrderStatus.ORDER_DELIVERED, label: "Delivered" },
  { value: OrderStatus.ORDER_CANCELLED, label: "Cancelled" },
  { value: OrderStatus.ORDER_EXPIRED, label: "Expired" },
  { value: OrderStatus.ORDER_SCHEDULED, label: "Scheduled" },
]

// Centralized helpers for UI decisions based on status
export function isOrderCancellable(status: OrderStatus): boolean {
  return (
    status === OrderStatus.ORDER_PENDING ||
    status === OrderStatus.ORDER_SCHEDULED
  )
}

export function shouldShowPriceInfo(status: OrderStatus): boolean {
  return (
    status !== OrderStatus.ORDER_PENDING && status !== OrderStatus.ORDER_EXPIRED
  )
}

export function isOrderPendingWithBids(
  status: OrderStatus,
  bidsCount?: number
): boolean {
  return (
    status === OrderStatus.ORDER_PENDING &&
    typeof bidsCount === "number" &&
    bidsCount > 0
  )
}

// ======================================================
// ENHANCED STATUS UTILITIES WITH EXPIRATION LOGIC
// ======================================================

/**
 * Enhanced order status resolver that considers expiration logic
 * This centralizes the logic that was scattered across components
 */
export function getEffectiveOrderStatus(
  status: OrderStatus,
  expiresAtIso?: string,
  opts?: {
    isRecurringOrder?: boolean
    autoConfirmAtIso?: string
  }
): OrderStatus {
  const now = Date.now()

  // Auto-confirm rule for recurring scheduled orders
  if (
    status === OrderStatus.ORDER_SCHEDULED &&
    opts?.isRecurringOrder &&
    opts.autoConfirmAtIso
  ) {
    const autoConfirmAt = new Date(opts.autoConfirmAtIso).getTime()
    if (now >= autoConfirmAt) {
      return OrderStatus.ORDER_CONFIRMED
    }
  }

  // Pending expiration rule
  if (status === OrderStatus.ORDER_PENDING && expiresAtIso) {
    const expiry = new Date(expiresAtIso).getTime()
    if (now >= expiry) {
      return OrderStatus.ORDER_EXPIRED
    }
  }

  return status
}

/**
 * Enhanced order badge class that considers bid count context
 * This centralizes the logic for showing different colors based on bids
 */
export function getEnhancedOrderBadgeClass(
  status: OrderStatus,
  expiresAtIso?: string,
  bidsCount?: number
): string {
  const effectiveStatus = getEffectiveOrderStatus(status, expiresAtIso)

  // Special handling for pending orders with bids
  if (effectiveStatus === OrderStatus.ORDER_PENDING) {
    if (bidsCount && bidsCount > 0) {
      return "bg-orange-100 text-orange-800" // Has active bids
    }
    return "bg-gray-100 text-gray-800" // No bids yet
  }

  return getOrderStatusConfig(effectiveStatus).badgeClass
}

/**
 * Check if an order is expired based on current time
 */
export function isOrderExpired(expiresAtIso?: string): boolean {
  if (!expiresAtIso) {
    return false
  }

  const expiry = new Date(expiresAtIso).getTime()
  const now = Date.now()
  return now >= expiry
}

/**
 * Get expiration banner configuration for orders
 */
export function getOrderExpirationBanner(
  status: OrderStatus,
  expiresAt?: string,
  expiresAtIso?: string
): {
  show: boolean
  isExpired: boolean
  bannerClass: string
  label: string
  expiresAt?: string
} | null {
  if (status !== OrderStatus.ORDER_PENDING || !expiresAt) {
    return null
  }

  const isExpired = isOrderExpired(expiresAtIso)
  const bannerText = getExpirationBannerText(isExpired, expiresAt, "order")

  return {
    show: true,
    isExpired,
    bannerClass: isExpired
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-orange-200 bg-orange-50 text-orange-700",
    label: `${bannerText.label} ${bannerText.timeText}`,
    expiresAt,
  }
}
