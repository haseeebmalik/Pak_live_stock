import { ContractOfferStatus, OfferStatus } from "@package/db"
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

// Offer Status Configuration
export const OFFER_STATUS_CONFIG: Record<OfferStatus, StatusConfig> = {
  [OfferStatus.OFFER_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Offer submitted, awaiting response",
  },
  [OfferStatus.OFFER_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Accepted",
    priority: 2,
    icon: CheckCircle,
    description: "Offer accepted by buyer",
  },
  [OfferStatus.OFFER_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Rejected",
    priority: 3,
    icon: XCircle,
    description: "Offer rejected by buyer",
  },
  [OfferStatus.OFFER_COUNTERED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Countered",
    priority: 4,
    icon: MessageSquare,
    description: "Buyer sent counter offer",
  },
  [OfferStatus.OFFER_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Withdrawn",
    priority: 5,
    icon: Ban,
    description: "Offer withdrawn by seller",
  },
  [OfferStatus.OFFER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Offer expired without response",
  },
}

// Contract Offer Status Configuration
export const CONTRACT_OFFER_STATUS_CONFIG: Record<
  ContractOfferStatus,
  StatusConfig
> = {
  [ContractOfferStatus.CONTRACT_OFFER_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Contract Offer submitted, awaiting response",
  },
  [ContractOfferStatus.CONTRACT_OFFER_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Accepted",
    priority: 2,
    icon: CheckCircle,
    description: "Contract Offer accepted by buyer",
  },
  [ContractOfferStatus.CONTRACT_OFFER_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Rejected",
    priority: 3,
    icon: XCircle,
    description: "Contract offer rejected by buyer",
  },
  [ContractOfferStatus.CONTRACT_OFFER_COUNTERED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Countered",
    priority: 4,
    icon: MessageSquare,
    description: "Buyer sent counter offer for contract",
  },
  [ContractOfferStatus.CONTRACT_OFFER_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Withdrawn",
    priority: 5,
    icon: Ban,
    description: "Contract offer withdrawn by seller",
  },
  [ContractOfferStatus.CONTRACT_OFFER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 6,
    icon: Timer,
    description: "Contract offer expired without response",
  },
}

// Utility functions for offer status
export function getOfferStatusConfig(status: OfferStatus): StatusConfig {
  return OFFER_STATUS_CONFIG[status]
}

export function getContractOfferStatusConfig(
  status: ContractOfferStatus
): StatusConfig {
  return CONTRACT_OFFER_STATUS_CONFIG[status]
}

// Enhanced status text functions
export function getOfferStatusText(status: OfferStatus): string {
  return getOfferStatusConfig(status).displayText
}

export function getContractOfferStatusText(
  status: ContractOfferStatus
): string {
  return getContractOfferStatusConfig(status).displayText
}

// Badge class functions
export function getOfferBadgeClass(status: OfferStatus): string {
  return getOfferStatusConfig(status).badgeClass
}

export function getContractOfferBadgeClass(
  status: ContractOfferStatus
): string {
  return getContractOfferStatusConfig(status).badgeClass
}

// Icon functions
export function getOfferStatusIcon(status: OfferStatus): LucideIcon {
  return getOfferStatusConfig(status).icon
}

export function getContractOfferStatusIcon(
  status: ContractOfferStatus
): LucideIcon {
  return getContractOfferStatusConfig(status).icon
}

// Background color functions for activity pills and highlights
export function getOfferActivityPillColor(status: OfferStatus): string {
  const config = getOfferStatusConfig(status)
  return `${config.textColor} ${config.backgroundColor}`
}

// Description functions
export function getOfferStatusDescription(status: OfferStatus): string {
  return getOfferStatusConfig(status).description
}

export function getContractOfferStatusDescription(
  status: ContractOfferStatus
): string {
  return getContractOfferStatusConfig(status).description
}

// Filter options for status dropdowns
export const OFFER_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: OfferStatus.OFFER_PENDING, label: "Pending" },
  { value: OfferStatus.OFFER_ACCEPTED, label: "Accepted" },
  { value: OfferStatus.OFFER_REJECTED, label: "Rejected" },
  { value: OfferStatus.OFFER_COUNTERED, label: "Countered" },
  { value: OfferStatus.OFFER_WITHDRAWN, label: "Withdrawn" },
  { value: OfferStatus.OFFER_EXPIRED, label: "Expired" },
]

export const CONTRACT_OFFER_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: ContractOfferStatus.CONTRACT_OFFER_PENDING, label: "Pending" },
  { value: ContractOfferStatus.CONTRACT_OFFER_ACCEPTED, label: "Accepted" },
  { value: ContractOfferStatus.CONTRACT_OFFER_REJECTED, label: "Rejected" },
  { value: ContractOfferStatus.CONTRACT_OFFER_COUNTERED, label: "Countered" },
  { value: ContractOfferStatus.CONTRACT_OFFER_WITHDRAWN, label: "Withdrawn" },
  { value: ContractOfferStatus.CONTRACT_OFFER_EXPIRED, label: "Expired" },
]

// Helper functions to check if status is in a category
export function isOfferStatusActive(status: OfferStatus): boolean {
  const activeStatuses: OfferStatus[] = [
    OfferStatus.OFFER_PENDING,
    OfferStatus.OFFER_COUNTERED,
  ]
  return activeStatuses.includes(status)
}

export function isOfferStatusCompleted(status: OfferStatus): boolean {
  const completedStatuses: OfferStatus[] = [
    OfferStatus.OFFER_ACCEPTED,
    OfferStatus.OFFER_REJECTED,
    OfferStatus.OFFER_WITHDRAWN,
    OfferStatus.OFFER_EXPIRED,
  ]
  return completedStatuses.includes(status)
}

export function isContractOfferStatusActive(
  status: ContractOfferStatus
): boolean {
  const activeStatuses: ContractOfferStatus[] = [
    ContractOfferStatus.CONTRACT_OFFER_PENDING,
    ContractOfferStatus.CONTRACT_OFFER_COUNTERED,
  ]
  return activeStatuses.includes(status)
}

export function isContractOfferStatusCompleted(
  status: ContractOfferStatus
): boolean {
  const completedStatuses: ContractOfferStatus[] = [
    ContractOfferStatus.CONTRACT_OFFER_ACCEPTED,
    ContractOfferStatus.CONTRACT_OFFER_REJECTED,
    ContractOfferStatus.CONTRACT_OFFER_WITHDRAWN,
    ContractOfferStatus.CONTRACT_OFFER_EXPIRED,
  ]
  return completedStatuses.includes(status)
}

// ======================================================
// ENHANCED OFFER UTILITIES WITH EXPIRATION LOGIC
// ======================================================

/**
 * Enhanced offer status resolver that considers expiration logic
 */
export function getEffectiveOfferStatus(
  status: OfferStatus,
  expiresAtIso?: string,
  createdAtIso?: string
): OfferStatus {
  // If not pending, return as-is
  if (status !== OfferStatus.OFFER_PENDING) {
    return status
  }

  // Check if expired
  if (expiresAtIso && createdAtIso) {
    const expiry = new Date(expiresAtIso).getTime()
    const created = new Date(createdAtIso).getTime()
    const now = Date.now()

    // Must be within valid time window
    if (created >= expiry || now >= expiry) {
      return OfferStatus.OFFER_EXPIRED
    }
  }

  return status
}

/**
 * Enhanced contract offer status resolver that considers expiration logic
 */
export function getEffectiveContractOfferStatus(
  status: ContractOfferStatus,
  expiresAtIso?: string,
  createdAtIso?: string
): ContractOfferStatus {
  // If not pending, return as-is
  if (status !== ContractOfferStatus.CONTRACT_OFFER_PENDING) {
    return status
  }

  // Check if expired
  if (expiresAtIso && createdAtIso) {
    const expiry = new Date(expiresAtIso).getTime()
    const created = new Date(createdAtIso).getTime()
    const now = Date.now()

    // Must be within valid time window
    if (created >= expiry || now >= expiry) {
      return ContractOfferStatus.CONTRACT_OFFER_EXPIRED
    }
  }

  return status
}

/**
 * Centralized function to get active offers count for an order
 * This replaces the scattered logic across components
 */
export function getActiveOffersCount(
  orderId: string,
  orderExpiresAtIso?: string,
  getOffersForOrderFn?: (orderId: string) => Array<{
    status: string
    expiresAt: string
    createdAt: string
  }>
): number {
  if (typeof window === "undefined" || !getOffersForOrderFn) {
    return 0
  }

  try {
    const offers = getOffersForOrderFn(orderId)
    const now = Date.now()

    // Check if the order itself has expired
    const orderExpired = orderExpiresAtIso
      ? new Date(orderExpiresAtIso).getTime() <= now
      : false

    if (orderExpired) return 0

    return offers.filter((b) => {
      const isPendingOrCountered =
        b.status === "OFFER_PENDING" || b.status === "OFFER_COUNTERED"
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
 * Check if a offer is expired based on current time
 */
export function isOfferExpired(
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
 * Check if a contract offer is expired based on current time
 */
export function isContractOfferExpired(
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
 * Get expiration banner configuration for offers
 */
export function getOfferExpirationBanner(
  status: OfferStatus,
  expiresAt?: string,
  opts?: { expiresAtIso?: string; createdAtIso?: string }
): {
  show: boolean
  isExpired: boolean
  bannerClass: string
  label: string
  expiresAt?: string
} | null {
  if (status !== OfferStatus.OFFER_PENDING || !expiresAt) {
    return null
  }

  const isExpired = isOfferExpired(
    opts?.expiresAtIso ?? expiresAt,
    opts?.createdAtIso
  )
  const bannerText = getExpirationBannerText(isExpired, expiresAt, "offer")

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
 * Get expiration banner configuration for contract offers
 */
export function getContractOfferExpirationBanner(
  status: ContractOfferStatus,
  expiresAt?: string,
  opts?: { expiresAtIso?: string; createdAtIso?: string }
): {
  show: boolean
  isExpired: boolean
  bannerClass: string
  label: string
  expiresAt?: string
} | null {
  if (status !== ContractOfferStatus.CONTRACT_OFFER_PENDING || !expiresAt) {
    return null
  }

  const isExpired = isContractOfferExpired(
    opts?.expiresAtIso ?? expiresAt,
    opts?.createdAtIso
  )
  const bannerText = getExpirationBannerText(isExpired, expiresAt, "offer")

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
