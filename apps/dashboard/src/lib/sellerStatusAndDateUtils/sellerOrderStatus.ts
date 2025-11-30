/**
 * Seller Order Status Configuration
 * Status enums, configurations, and basic utilities
 */

import {
  Calendar,
  CheckCircle,
  CheckCircle2,
  Clock,
  type LucideIcon,
  MapPin,
  Package,
  Timer,
  Truck,
  XCircle,
} from "lucide-react"

// ============================================
// SELLER ORDER STATUS CONFIGURATION
// ============================================

export enum SellerOrderStatus {
  ORDER_CONFIRMED = "ORDER_CONFIRMED",
  ORDER_DISPATCHED = "ORDER_DISPATCHED",
  ORDER_DELIVERED = "ORDER_DELIVERED",
  ORDER_ARRIVED = "ORDER_ARRIVED",
  BUYER_ON_WAY = "BUYER_ON_WAY",
  BUYER_ARRIVED = "BUYER_ARRIVED",
  ORDER_CANCELLED = "ORDER_CANCELLED",
  ORDER_PENDING = "ORDER_PENDING",
  ORDER_EXPIRED = "ORDER_EXPIRED",
  ORDER_SCHEDULED = "ORDER_SCHEDULED",
}

// Seller Order Status Configuration (matching buyer pattern)
export const SELLER_ORDER_STATUS_CONFIG: Record<
  SellerOrderStatus,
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
  [SellerOrderStatus.ORDER_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Order placed, awaiting offers or confirmation",
  },
  [SellerOrderStatus.ORDER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Order expired - Offer not accepted in time",
  },
  [SellerOrderStatus.ORDER_CONFIRMED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Confirmed",
    priority: 2,
    icon: CheckCircle,
    description: "Order confirmed, preparing for dispatch",
  },
  [SellerOrderStatus.ORDER_DISPATCHED]: {
    badgeClass: "bg-indigo-100 text-indigo-800",
    textColor: "text-indigo-600",
    backgroundColor: "bg-indigo-50",
    displayText: "Dispatched",
    priority: 3,
    icon: Truck,
    description: "Order dispatched for delivery",
  },
  [SellerOrderStatus.ORDER_ARRIVED]: {
    badgeClass: "bg-purple-100 text-purple-800",
    textColor: "text-purple-600",
    backgroundColor: "bg-purple-50",
    displayText: "Reached",
    priority: 4,
    icon: Package,
    description: "Order reached at destination",
  },
  [SellerOrderStatus.BUYER_ON_WAY]: {
    badgeClass: "bg-indigo-100 text-indigo-800",
    textColor: "text-indigo-600",
    backgroundColor: "bg-indigo-50",
    displayText: "Buyer On Way",
    priority: 3,
    icon: Truck,
    description: "Buyer is on the way to pick up the order",
  },
  [SellerOrderStatus.BUYER_ARRIVED]: {
    badgeClass: "bg-purple-100 text-purple-800",
    textColor: "text-purple-600",
    backgroundColor: "bg-purple-50",
    displayText: "Buyer Arrived",
    priority: 4,
    icon: MapPin,
    description: "Buyer has arrived at the pickup location",
  },
  [SellerOrderStatus.ORDER_DELIVERED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Delivered",
    priority: 5,
    icon: CheckCircle2,
    description: "Order delivered successfully",
  },
  [SellerOrderStatus.ORDER_CANCELLED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Cancelled",
    priority: 7,
    icon: XCircle,
    description: "Order cancelled",
  },
  [SellerOrderStatus.ORDER_SCHEDULED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Scheduled",
    priority: 8,
    icon: Calendar,
    description: "Order scheduled for delivery",
  },
}

// Utility functions for seller order status
export function getSellerOrderStatusConfig(status: SellerOrderStatus) {
  return SELLER_ORDER_STATUS_CONFIG[status]
}

export function getSellerOrderStatusText(status: SellerOrderStatus): string {
  return getSellerOrderStatusConfig(status).displayText
}

export function getSellerOrderBadgeClass(
  status: SellerOrderStatus,
  offersCount?: number
): string {
  if (status === SellerOrderStatus.ORDER_PENDING) {
    if (offersCount && offersCount > 0) {
      return "bg-orange-100 text-orange-800"
    }
    return "bg-gray-100 text-gray-800"
  }
  return getSellerOrderStatusConfig(status).badgeClass
}

export function getSellerOrderStatusIcon(
  status: SellerOrderStatus
): LucideIcon {
  return getSellerOrderStatusConfig(status).icon
}

export function getSellerOrderActivityPillColor(
  status: SellerOrderStatus
): string {
  const config = getSellerOrderStatusConfig(status)
  return `${config.textColor} ${config.backgroundColor}`
}

// Solid background color for activity icon container to ensure contrast
export function getSellerOrderActivitySolidBg(
  status: SellerOrderStatus
): string {
  switch (status) {
    case SellerOrderStatus.ORDER_CANCELLED:
    case SellerOrderStatus.ORDER_EXPIRED:
      return "bg-red-500"
    case SellerOrderStatus.ORDER_PENDING:
      return "bg-orange-500"
    case SellerOrderStatus.ORDER_CONFIRMED:
    case SellerOrderStatus.ORDER_SCHEDULED:
      return "bg-blue-500"
    case SellerOrderStatus.ORDER_DISPATCHED:
    case SellerOrderStatus.BUYER_ON_WAY:
      return "bg-indigo-500"
    case SellerOrderStatus.ORDER_ARRIVED:
    case SellerOrderStatus.BUYER_ARRIVED:
      return "bg-purple-500"
    case SellerOrderStatus.ORDER_DELIVERED:
      return "bg-green-500"
    default:
      return "bg-gray-500"
  }
}

export function getSellerOrderStatusDescription(
  status: SellerOrderStatus
): string {
  return getSellerOrderStatusConfig(status).description
}

// Enhanced status utilities with expiration logic
export function getEffectiveSellerOrderStatus(
  status: SellerOrderStatus,
  expiresAtIso?: string,
  opts?: {
    isRecurringOrder?: boolean
    autoConfirmAtIso?: string
  }
): SellerOrderStatus {
  const now = Date.now()

  // Auto-confirm rule for recurring scheduled orders
  if (
    status === SellerOrderStatus.ORDER_SCHEDULED &&
    opts?.isRecurringOrder &&
    opts.autoConfirmAtIso
  ) {
    const autoConfirmAt = new Date(opts.autoConfirmAtIso).getTime()
    if (now >= autoConfirmAt) {
      return SellerOrderStatus.ORDER_CONFIRMED
    }
  }

  // Pending expiration rule
  if (status === SellerOrderStatus.ORDER_PENDING && expiresAtIso) {
    const expiry = new Date(expiresAtIso).getTime()
    if (now >= expiry) {
      return SellerOrderStatus.ORDER_EXPIRED
    }
  }

  return status
}

export function getEnhancedSellerOrderBadgeClass(
  status: SellerOrderStatus,
  expiresAtIso?: string,
  offersCount?: number
): string {
  const effectiveStatus = getEffectiveSellerOrderStatus(status, expiresAtIso)

  // Special handling for pending orders with offers
  if (effectiveStatus === SellerOrderStatus.ORDER_PENDING) {
    if (offersCount && offersCount > 0) {
      return "bg-orange-100 text-orange-800" // Has active offers
    }
    return "bg-gray-100 text-gray-800" // No offers yet
  }

  return getSellerOrderStatusConfig(effectiveStatus).badgeClass
}

export function isSellerOrderExpired(expiresAtIso?: string): boolean {
  if (!expiresAtIso) {
    return false
  }

  const expiry = new Date(expiresAtIso).getTime()
  const now = Date.now()
  return now >= expiry
}

/**
 * Check if a seller order is truly expired by considering both status and expiresAt date
 * This ensures we don't just rely on status but also check the actual expiration time
 */
export function isSellerOrderTrulyExpired(
  status: SellerOrderStatus,
  expiresAtIso?: string
): boolean {
  // If status is already ORDER_EXPIRED, check if it's actually expired by time
  if (status === SellerOrderStatus.ORDER_EXPIRED) {
    return true // Status is already expired
  }

  // If status is ORDER_PENDING, check if it has expired by time
  if (status === SellerOrderStatus.ORDER_PENDING && expiresAtIso) {
    return isSellerOrderExpired(expiresAtIso)
  }

  return false
}

export function isSellerOrderPendingWithOffers(
  status: SellerOrderStatus,
  offersCount?: number
): boolean {
  return (
    status === SellerOrderStatus.ORDER_PENDING &&
    typeof offersCount === "number" &&
    offersCount > 0
  )
}

export function shouldShowSellerPriceInfo(
  status: SellerOrderStatus,
  expiresAtIso?: string
): boolean {
  // Don't show price info for pending orders or truly expired orders
  if (status === SellerOrderStatus.ORDER_PENDING) {
    return false
  }

  if (isSellerOrderTrulyExpired(status, expiresAtIso)) {
    return false
  }

  return true
}

export function isSellerOrderCancellable(status: SellerOrderStatus): boolean {
  return (
    status === SellerOrderStatus.ORDER_PENDING ||
    status === SellerOrderStatus.ORDER_SCHEDULED
  )
}
