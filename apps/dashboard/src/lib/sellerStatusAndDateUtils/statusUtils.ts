/**
 * Seller Status Utilities
 * Centralized utilities for seller status management and formatting
 */

import { AlertTriangle, CheckCircle, Clock, Flame, XCircle } from "lucide-react"

import type { LucideIcon } from "lucide-react"

// ============================================
// SELLER CONTRACT STATUS TYPES
// ============================================

export type SellerContractStatus =
  | "PENDING_OFFER"
  | "OFFER_SUBMITTED"
  | "OFFER_SENT"
  | "BUYER_COUNTER"
  | "OFFER_COUNTERED"
  | "OFFER_ACCEPTED"
  | "OFFER_REJECTED"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "CANCELLED"

export interface SellerStatusConfig {
  badgeClass: string
  textColor: string
  backgroundColor: string
  displayText: string
  priority: number
  icon: LucideIcon
  description: string
}

// ============================================
// SELLER CONTRACT STATUS CONFIGURATION
// ============================================

export const SELLER_CONTRACT_STATUS_CONFIG: Record<
  SellerContractStatus,
  SellerStatusConfig
> = {
  PENDING_OFFER: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Pending",
    priority: 9,
    icon: Clock,
    description: "Awaiting offer submission",
  },
  OFFER_SUBMITTED: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Offer Submitted",
    priority: 2,
    icon: Clock,
    description: "Offer submitted, awaiting response",
  },
  OFFER_SENT: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Offer Sent",
    priority: 2,
    icon: Clock,
    description: "Offer submitted, awaiting response",
  },
  BUYER_COUNTER: {
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 font-medium",
    textColor: "text-emerald-600",
    backgroundColor: "bg-emerald-50",
    displayText: "Buyer's Counter Offer",
    priority: 1,
    icon: Flame,
    description: "Buyer sent counter offer - review and respond",
  },
  OFFER_COUNTERED: {
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 font-medium",
    textColor: "text-emerald-600",
    backgroundColor: "bg-emerald-50",
    displayText: "Buyer's Counter Offer",
    priority: 1,
    icon: Flame,
    description: "Buyer sent counter offer - review and respond",
  },
  OFFER_ACCEPTED: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Offer Accepted",
    priority: 1,
    icon: CheckCircle,
    description: "Offer accepted by buyer",
  },
  OFFER_REJECTED: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Offer Rejected",
    priority: 10,
    icon: XCircle,
    description: "Offer rejected by buyer",
  },
  ACTIVE: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Active",
    priority: 3,
    icon: CheckCircle,
    description: "Contract is active and generating orders",
  },
  PAUSED: {
    badgeClass: "bg-yellow-100 text-yellow-800",
    textColor: "text-yellow-600",
    backgroundColor: "bg-yellow-50",
    displayText: "Paused",
    priority: 4,
    icon: AlertTriangle,
    description: "Contract is temporarily paused",
  },
  COMPLETED: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Completed",
    priority: 5,
    icon: CheckCircle,
    description: "Contract completed successfully",
  },
  CANCELLED: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Cancelled",
    priority: 6,
    icon: XCircle,
    description: "Contract cancelled",
  },
}

// ============================================
// SELLER CONTRACT STATUS UTILITIES
// ============================================

export function getSellerContractStatusConfig(
  status: SellerContractStatus
): SellerStatusConfig {
  return SELLER_CONTRACT_STATUS_CONFIG[status]
}

export function getSellerContractStatusText(
  status: SellerContractStatus
): string {
  return getSellerContractStatusConfig(status).displayText
}

export function getSellerContractBadgeClass(
  status: SellerContractStatus
): string {
  return getSellerContractStatusConfig(status).badgeClass
}

export function getSellerContractStatusIcon(
  status: SellerContractStatus
): LucideIcon {
  return getSellerContractStatusConfig(status).icon
}

export function getSellerContractStatusDescription(
  status: SellerContractStatus
): string {
  return getSellerContractStatusConfig(status).description
}

// ============================================
// COMMON UTILS
// ============================================

export function formatSellerCurrency(amount: string): string {
  return amount.startsWith("PKR") ? amount : `PKR ${amount}`
}

export function getSellerStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    // Order statuses (matching schema OrderStatus enum)
    ORDER_CONFIRMED: "text-green-600 bg-green-50",
    ORDER_DISPATCHED: "text-blue-600 bg-blue-50",
    ORDER_DELIVERED: "text-green-600 bg-green-50",
    ORDER_ARRIVED: "text-emerald-700 bg-emerald-100 border-emerald-200", // Enhanced for success
    ORDER_CANCELLED: "text-red-600 bg-red-50",
    ORDER_PENDING: "text-yellow-600 bg-yellow-50",
    ORDER_EXPIRED: "text-gray-600 bg-gray-50",
    ORDER_SCHEDULED: "text-blue-600 bg-blue-50",

    // Contract statuses
    CONTRACT_ACTIVE: "text-green-600 bg-green-50",
    PAUSED: "text-yellow-600 bg-yellow-50",
    COMPLETED: "text-blue-600 bg-blue-50",
    OFFER_SUBMITTED: "text-blue-600 bg-blue-50",
    OFFER_ACCEPTED: "text-green-600 bg-green-50",
    OFFER_COUNTERED: "text-green-800 bg-green-100 border-green-300",

    // Farm statuses
    ACTIVE: "text-green-600 bg-green-50",
    INACTIVE: "text-gray-600 bg-gray-50",
    SUSPENDED: "text-red-600 bg-red-50",
  }

  return statusColors[status] || "text-gray-600 bg-gray-50"
}

// Enhanced status colors with special styling for ORDER_ARRIVED
// Removed unused: getSellerStatusColorWithMessage

export function getSellerStatusLabel(status: string): string {
  const statusLabels: Record<string, string> = {
    // Order statuses (matching schema OrderStatus enum)
    ORDER_CONFIRMED: "Confirmed",
    ORDER_DISPATCHED: "Dispatched",
    ORDER_DELIVERED: "Delivered",
    ORDER_ARRIVED: "📍 At Buyer Location",
    ORDER_CANCELLED: "Cancelled",
    ORDER_PENDING: "Pending",
    ORDER_EXPIRED: "Expired",
    ORDER_SCHEDULED: "Scheduled",

    // Contract statuses
    CONTRACT_ACTIVE: "Active",
    PAUSED: "Paused",
    COMPLETED: "Completed",
    OFFER_SUBMITTED: "Offer Submitted",
    OFFER_ACCEPTED: "Offer Accepted",
    OFFER_COUNTERED: "Buyer's Counter Offer",

    // Farm statuses
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    SUSPENDED: "Suspended",
  }

  return statusLabels[status] || status
}

// Enhanced status labels with encouraging messages for sellers
// Removed unused: getSellerStatusLabelWithMessage

// ============================================
// SELLER ORDER UTILITIES
// ============================================
