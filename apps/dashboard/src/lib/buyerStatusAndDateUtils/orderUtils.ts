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

import type { ActivityType } from "@package/db"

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
    description: "Order placed, awaiting offers or confirmation",
  },
  [OrderStatus.ORDER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Order expired - No offer accepted in time",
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
  [OrderStatus.BUYER_ON_WAY]: {
    badgeClass: "bg-indigo-100 text-indigo-800",
    textColor: "text-indigo-600",
    backgroundColor: "bg-indigo-50",
    displayText: "Buyer On Way",
    priority: 3,
    icon: Truck,
    description: "Buyer is on the way with own vehicle",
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
  [OrderStatus.BUYER_ARRIVED]: {
    badgeClass: "bg-purple-100 text-purple-800",
    textColor: "text-purple-600",
    backgroundColor: "bg-purple-50",
    displayText: "Buyer reached",
    priority: 4,
    icon: Package,
    description: "Buyer reached at pickup point",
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
  status: OrderStatus
  // offersCount?: number
): string {
  // Always use centralized color system - pending orders are always orange
  return getOrderStatusConfig(status).badgeClass
}

// Icon functions
export function getOrderStatusIcon(status: OrderStatus): LucideIcon {
  return getOrderStatusConfig(status).icon
}

// Background color functions for activity pills and highlights
export function getOrderActivityPillColor(
  statusOrActivity: OrderStatus | ActivityType | string
): string {
  const t = String(statusOrActivity)

  // Explicitly handle only offer-related activities
  // if (t.includes("OFFER_SUBMITTED") || t.includes("OFFER_SENT")) {
  //   return "text-blue-600 bg-blue-50"
  // }
  // if (t.includes("OFFER_ACCEPTED")) {
  //   return "text-green-600 bg-green-50"
  // }
  // if (t.includes("OFFER_COUNTERED") || t.includes("BUYER_COUNTER")) {
  //   return "text-emerald-600 bg-emerald-50"
  // }

  // Fallback to order status-based colors when applicable
  if ((ORDER_STATUS_CONFIG as Record<string, unknown>)[t]) {
    const config = getOrderStatusConfig(t as unknown as OrderStatus)
    return `${config.textColor} ${config.backgroundColor}`
  }

  // Default neutral styling
  return ""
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
  { value: OrderStatus.BUYER_ON_WAY, label: "Buyer On Way" },
  { value: OrderStatus.ORDER_ARRIVED, label: "Arrived" },
  { value: OrderStatus.BUYER_ARRIVED, label: "Buyer reached" },
  { value: OrderStatus.ORDER_DELIVERED, label: "Delivered" },
  { value: OrderStatus.ORDER_CANCELLED, label: "Cancelled" },
  { value: OrderStatus.ORDER_EXPIRED, label: "Expired" },
  { value: OrderStatus.ORDER_SCHEDULED, label: "Scheduled" },
]

// Centralized helpers for UI decisions based on status
export function isOrderCancellable(
  status: OrderStatus,
  expiresAtIso?: string
): boolean {
  // Don't allow cancellation if order is truly expired
  if (isOrderTrulyExpired(status, expiresAtIso)) {
    return false
  }

  return (
    status === OrderStatus.ORDER_PENDING ||
    status === OrderStatus.ORDER_SCHEDULED
  )
}

export function shouldShowPriceInfo(
  status: OrderStatus,
  expiresAtIso?: string
): boolean {
  // Only show price info for confirmed and later stages
  if (
    status === OrderStatus.ORDER_CONFIRMED ||
    status === OrderStatus.ORDER_DISPATCHED ||
    status === OrderStatus.BUYER_ON_WAY ||
    status === OrderStatus.ORDER_ARRIVED ||
    status === OrderStatus.BUYER_ARRIVED ||
    status === OrderStatus.ORDER_DELIVERED
  ) {
    return true
  }

  // Hide for pending, scheduled, expired, cancelled and any other states
  if (status === OrderStatus.ORDER_PENDING) return false
  if (status === OrderStatus.ORDER_SCHEDULED) return false
  if (status === OrderStatus.ORDER_CANCELLED) return false
  if (isOrderTrulyExpired(status, expiresAtIso)) return false

  return false
}

export function isOrderPendingWithOffers(
  status: OrderStatus,
  offersCount?: number
): boolean {
  return (
    status === OrderStatus.ORDER_PENDING &&
    typeof offersCount === "number" &&
    offersCount > 0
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
 * Enhanced order badge class that considers expiration logic
 * This centralizes the logic for showing colors based on effective status
 */
// Removed redundant getEnhancedOrderBadgeClass (unused)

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
 * Check if an order is truly expired by considering both status and expiresAt date
 * This ensures we don't just rely on status but also check the actual expiration time
 */
export function isOrderTrulyExpired(
  status: OrderStatus,
  expiresAtIso?: string
): boolean {
  // If status is already ORDER_EXPIRED, check if it's actually expired by time
  if (status === OrderStatus.ORDER_EXPIRED) {
    return true // Status is already expired
  }

  // If status is ORDER_PENDING, check if it has expired by time
  if (status === OrderStatus.ORDER_PENDING && expiresAtIso) {
    return isOrderExpired(expiresAtIso)
  }

  return false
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
