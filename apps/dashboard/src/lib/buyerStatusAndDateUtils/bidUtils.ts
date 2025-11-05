import { BidStatus, ContractBidStatus } from "@package/db"
import {
  Ban,
  CheckCircle,
  Clock,
  type LucideIcon,
  MessageSquare,
  Timer,
  XCircle,
} from "lucide-react"

// Import shared types and utilities
import type { StatusConfig } from "."

import { getExpirationBannerText } from "./dateTimeUtils"

// Bid Status Configuration
export const BID_STATUS_CONFIG: Record<BidStatus, StatusConfig> = {
  [BidStatus.BID_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Bid submitted, awaiting response",
  },
  [BidStatus.BID_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Accepted",
    priority: 2,
    icon: CheckCircle,
    description: "Bid accepted by buyer",
  },
  [BidStatus.BID_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Rejected",
    priority: 3,
    icon: XCircle,
    description: "Bid rejected by buyer",
  },
  [BidStatus.BID_COUNTERED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Countered",
    priority: 4,
    icon: MessageSquare,
    description: "Buyer sent counter offer",
  },
  [BidStatus.BID_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Withdrawn",
    priority: 5,
    icon: Ban,
    description: "Bid withdrawn by seller",
  },
  [BidStatus.BID_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Bid expired without response",
  },
}

// Contract Bid Status Configuration
export const CONTRACT_BID_STATUS_CONFIG: Record<
  ContractBidStatus,
  StatusConfig
> = {
  [ContractBidStatus.CONTRACT_BID_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Contract bid submitted, awaiting response",
  },
  [ContractBidStatus.CONTRACT_BID_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Accepted",
    priority: 2,
    icon: CheckCircle,
    description: "Contract bid accepted by buyer",
  },
  [ContractBidStatus.CONTRACT_BID_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Rejected",
    priority: 3,
    icon: XCircle,
    description: "Contract bid rejected by buyer",
  },
  [ContractBidStatus.CONTRACT_BID_COUNTERED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Countered",
    priority: 4,
    icon: MessageSquare,
    description: "Buyer sent counter offer for contract",
  },
  [ContractBidStatus.CONTRACT_BID_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Withdrawn",
    priority: 5,
    icon: Ban,
    description: "Contract bid withdrawn by seller",
  },
  [ContractBidStatus.CONTRACT_BID_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Contract bid expired without response",
  },
}

// Utility functions for bid status
export function getBidStatusConfig(status: BidStatus): StatusConfig {
  return BID_STATUS_CONFIG[status]
}

export function getContractBidStatusConfig(
  status: ContractBidStatus
): StatusConfig {
  return CONTRACT_BID_STATUS_CONFIG[status]
}

// Enhanced status text functions
export function getBidStatusText(status: BidStatus): string {
  return getBidStatusConfig(status).displayText
}

export function getContractBidStatusText(status: ContractBidStatus): string {
  return getContractBidStatusConfig(status).displayText
}

// Badge class functions
export function getBidBadgeClass(status: BidStatus): string {
  return getBidStatusConfig(status).badgeClass
}

export function getContractBidBadgeClass(status: ContractBidStatus): string {
  return getContractBidStatusConfig(status).badgeClass
}

// Icon functions
export function getBidStatusIcon(status: BidStatus): LucideIcon {
  return getBidStatusConfig(status).icon
}

export function getContractBidStatusIcon(
  status: ContractBidStatus
): LucideIcon {
  return getContractBidStatusConfig(status).icon
}

// Background color functions for activity pills and highlights
export function getBidActivityPillColor(status: BidStatus): string {
  const config = getBidStatusConfig(status)
  return `${config.textColor} ${config.backgroundColor}`
}

// Description functions
export function getBidStatusDescription(status: BidStatus): string {
  return getBidStatusConfig(status).description
}

export function getContractBidStatusDescription(
  status: ContractBidStatus
): string {
  return getContractBidStatusConfig(status).description
}

// Filter options for status dropdowns
export const BID_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: BidStatus.BID_PENDING, label: "Pending" },
  { value: BidStatus.BID_ACCEPTED, label: "Accepted" },
  { value: BidStatus.BID_REJECTED, label: "Rejected" },
  { value: BidStatus.BID_COUNTERED, label: "Countered" },
  { value: BidStatus.BID_WITHDRAWN, label: "Withdrawn" },
  { value: BidStatus.BID_EXPIRED, label: "Expired" },
]

export const CONTRACT_BID_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: ContractBidStatus.CONTRACT_BID_PENDING, label: "Pending" },
  { value: ContractBidStatus.CONTRACT_BID_ACCEPTED, label: "Accepted" },
  { value: ContractBidStatus.CONTRACT_BID_REJECTED, label: "Rejected" },
  { value: ContractBidStatus.CONTRACT_BID_COUNTERED, label: "Countered" },
  { value: ContractBidStatus.CONTRACT_BID_WITHDRAWN, label: "Withdrawn" },
  { value: ContractBidStatus.CONTRACT_BID_EXPIRED, label: "Expired" },
]

// Helper functions to check if status is in a category
export function isBidStatusActive(status: BidStatus): boolean {
  const activeStatuses: BidStatus[] = [
    BidStatus.BID_PENDING,
    BidStatus.BID_COUNTERED,
  ]
  return activeStatuses.includes(status)
}

export function isBidStatusCompleted(status: BidStatus): boolean {
  const completedStatuses: BidStatus[] = [
    BidStatus.BID_ACCEPTED,
    BidStatus.BID_REJECTED,
    BidStatus.BID_WITHDRAWN,
    BidStatus.BID_EXPIRED,
  ]
  return completedStatuses.includes(status)
}

export function isContractBidStatusActive(status: ContractBidStatus): boolean {
  const activeStatuses: ContractBidStatus[] = [
    ContractBidStatus.CONTRACT_BID_PENDING,
    ContractBidStatus.CONTRACT_BID_COUNTERED,
  ]
  return activeStatuses.includes(status)
}

export function isContractBidStatusCompleted(
  status: ContractBidStatus
): boolean {
  const completedStatuses: ContractBidStatus[] = [
    ContractBidStatus.CONTRACT_BID_ACCEPTED,
    ContractBidStatus.CONTRACT_BID_REJECTED,
    ContractBidStatus.CONTRACT_BID_WITHDRAWN,
    ContractBidStatus.CONTRACT_BID_EXPIRED,
  ]
  return completedStatuses.includes(status)
}

// ======================================================
// ENHANCED BID UTILITIES WITH EXPIRATION LOGIC
// ======================================================

/**
 * Enhanced bid status resolver that considers expiration logic
 */
export function getEffectiveBidStatus(
  status: BidStatus,
  expiresAtIso?: string,
  createdAtIso?: string
): BidStatus {
  // If not pending, return as-is
  if (status !== BidStatus.BID_PENDING) {
    return status
  }

  // Check if expired
  if (expiresAtIso && createdAtIso) {
    const expiry = new Date(expiresAtIso).getTime()
    const created = new Date(createdAtIso).getTime()
    const now = Date.now()

    // Must be within valid time window
    if (created >= expiry || now >= expiry) {
      return BidStatus.BID_EXPIRED
    }
  }

  return status
}

/**
 * Enhanced contract bid status resolver that considers expiration logic
 */
export function getEffectiveContractBidStatus(
  status: ContractBidStatus,
  expiresAtIso?: string,
  createdAtIso?: string
): ContractBidStatus {
  // If not pending, return as-is
  if (status !== ContractBidStatus.CONTRACT_BID_PENDING) {
    return status
  }

  // Check if expired
  if (expiresAtIso && createdAtIso) {
    const expiry = new Date(expiresAtIso).getTime()
    const created = new Date(createdAtIso).getTime()
    const now = Date.now()

    // Must be within valid time window
    if (created >= expiry || now >= expiry) {
      return ContractBidStatus.CONTRACT_BID_EXPIRED
    }
  }

  return status
}

/**
 * Centralized function to get active bids count for an order
 * This replaces the scattered logic across components
 */
export function getActiveBidsCount(
  orderId: string,
  orderExpiresAtIso?: string,
  getBidsForOrderFn?: (orderId: string) => Array<{
    status: string
    expiresAt: string
    createdAt: string
  }>
): number {
  if (typeof window === "undefined" || !getBidsForOrderFn) {
    return 0
  }

  try {
    const bids = getBidsForOrderFn(orderId)
    const now = Date.now()

    // Check if the order itself has expired
    const orderExpired = orderExpiresAtIso
      ? new Date(orderExpiresAtIso).getTime() <= now
      : false

    if (orderExpired) return 0

    return bids.filter((b) => {
      const isPendingOrCountered =
        b.status === "BID_PENDING" || b.status === "BID_COUNTERED"
      const created = new Date(b.createdAt).getTime()
      const expires = new Date(b.expiresAt).getTime()
      const hasValidWindow = created < expires && now < expires
      return isPendingOrCountered && hasValidWindow
    }).length
  } catch {
    return 0
  }
}

/**
 * Check if a bid is expired based on current time
 */
export function isBidExpired(
  expiresAtIso?: string,
  createdAtIso?: string
): boolean {
  if (!expiresAtIso || !createdAtIso) {
    return false
  }

  const expiry = new Date(expiresAtIso).getTime()
  const created = new Date(createdAtIso).getTime()
  const now = Date.now()

  return created >= expiry || now >= expiry
}

/**
 * Check if a contract bid is expired based on current time
 */
export function isContractBidExpired(
  expiresAtIso?: string,
  createdAtIso?: string
): boolean {
  if (!expiresAtIso || !createdAtIso) {
    return false
  }

  const expiry = new Date(expiresAtIso).getTime()
  const created = new Date(createdAtIso).getTime()
  const now = Date.now()

  return created >= expiry || now >= expiry
}

/**
 * Get expiration banner configuration for bids
 */
export function getBidExpirationBanner(
  status: BidStatus,
  expiresAt?: string,
  opts?: { expiresAtIso?: string; createdAtIso?: string }
): {
  show: boolean
  isExpired: boolean
  bannerClass: string
  label: string
  expiresAt?: string
} | null {
  if (status !== BidStatus.BID_PENDING || !expiresAt) {
    return null
  }

  const isExpired = isBidExpired(
    opts?.expiresAtIso ?? expiresAt,
    opts?.createdAtIso
  )
  const bannerText = getExpirationBannerText(isExpired, expiresAt, "bid")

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

/**
 * Get expiration banner configuration for contract bids
 */
export function getContractBidExpirationBanner(
  status: ContractBidStatus,
  expiresAt?: string,
  opts?: { expiresAtIso?: string; createdAtIso?: string }
): {
  show: boolean
  isExpired: boolean
  bannerClass: string
  label: string
  expiresAt?: string
} | null {
  if (status !== ContractBidStatus.CONTRACT_BID_PENDING || !expiresAt) {
    return null
  }

  const isExpired = isContractBidExpired(
    opts?.expiresAtIso ?? expiresAt,
    opts?.createdAtIso
  )
  const bannerText = getExpirationBannerText(isExpired, expiresAt, "bid")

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

// Re-export date/time utilities for convenience
export {
  formatDateTime,
  formatDate,
  formatTime,
  formatRelativeTime,
  formatTimeString,
  formatTimeRange,
  getTimeRemaining,
  isToday,
  isYesterday,
  formatSmartDate,
  formatDeliverySchedule,
  getExpirationBannerText,
  TIME_FORMATS,
} from "./dateTimeUtils"
