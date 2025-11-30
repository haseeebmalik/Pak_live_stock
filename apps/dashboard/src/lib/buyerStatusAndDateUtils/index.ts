import { ContractOfferStatus, ContractStatus, OfferStatus } from "@package/db"
import { HelpCircle, type LucideIcon } from "lucide-react"

import type { OrderStatus, ReportStatus } from "@package/db"

// Import only what's needed for the generic functions
import { getContractStatusConfig } from "./contractUtils"
import {
  getContractOfferStatusConfig,
  getOfferStatusConfig,
} from "./offerUtils"
import { getOrderStatusConfig, ORDER_STATUS_CONFIG } from "./orderUtils"
import { getReportStatusConfig, REPORT_STATUS_CONFIG } from "./reportUtils"

// Shared status utility functions for consistent UI across orders, contracts, offers, and reports

export type StatusType =
  | OrderStatus
  | ContractStatus
  | OfferStatus
  | ContractOfferStatus
  | ReportStatus

export interface StatusConfig {
  badgeClass: string
  textColor: string
  backgroundColor: string
  displayText: string
  priority: number // Lower number = higher priority for sorting
  icon: LucideIcon
  description: string
}

// Re-export all utilities for backward compatibility
export {
  // Order utilities
  ORDER_STATUS_CONFIG,
  getOrderStatusConfig,
  getOrderStatusText,
  getOrderBadgeClass,
  getOrderStatusIcon,
  getOrderActivityPillColor,
  getOrderStatusDescription,
  ORDER_STATUS_FILTER_OPTIONS,
  getEffectiveOrderStatus,
  isOrderExpired,
  isOrderTrulyExpired,
  getOrderExpirationBanner,
  isOrderCancellable,
  shouldShowPriceInfo,
  isOrderPendingWithOffers,
} from "./orderUtils"

export {
  // Offer utilities
  getOfferStatusConfig,
  getContractOfferStatusConfig,
  getOfferStatusText,
  getContractOfferStatusText,
  getOfferBadgeClass,
  getContractOfferBadgeClass,
  getOfferStatusIcon,
  getContractOfferStatusIcon,
  getOfferStatusDescription,
  getContractOfferStatusDescription,
  OFFER_STATUS_FILTER_OPTIONS,
  CONTRACT_OFFER_STATUS_FILTER_OPTIONS,
  isOfferStatusActive,
  isOfferStatusCompleted,
  isContractOfferStatusActive,
  isContractOfferStatusCompleted,
  getEffectiveOfferStatus,
  getEffectiveContractOfferStatus,
  getActiveOffersCount,
  isOfferExpired,
  isContractOfferExpired,
  getOfferExpirationBanner,
  getContractOfferExpirationBanner,
} from "./offerUtils"

export {
  // Report utilities
  REPORT_STATUS_CONFIG,
  getReportStatusConfig,
  getReportStatusText,
  getReportBadgeClass,
  getReportStatusIcon,
  getReportStatusDescription,
  REPORT_STATUS_FILTER_OPTIONS,
} from "./reportUtils"

export {
  // Contract utilities
  getContractStatusConfig,
  getContractStatusText,
  getContractBadgeClass,
  getContractStatusIcon,
  getContractStatusDescription,
  CONTRACT_STATUS_FILTER_OPTIONS,
  isContractStatusActive,
  isContractStatusCompleted,
  getEffectiveContractStatus,
  isContractExpired,
  getContractExpirationBanner,
  filterOutExpiredContracts,
  // Contract Extension utilities
  getContractExtensionStatusConfig,
  getContractExtensionStatusText,
  getContractExtensionBadgeClass,
  getContractExtensionStatusIcon,
  getContractExtensionStatusDescription,
  CONTRACT_EXTENSION_STATUS_FILTER_OPTIONS,
  getEffectiveContractExtensionStatus,
  isContractExtensionExpired,
  getContractExtensionExpirationBanner,
  // Centralized helpers for extension request display
  canRequestContractExtension,
  getPendingContractExtension,
} from "./contractUtils"

// Re-export date/time utilities for backward compatibility
export {
  formatDateTime,
  formatDate,
  formatTime,
  formatRelativeTime,
  formatTimeString,
  formatTimeRange,
  formatTimeSlotString,
  formatPeriodRangeString,
  getTimeRemaining,
  isToday,
  isYesterday,
  formatSmartDate,
  formatDeliverySchedule,
  getExpirationBannerText,
  TIME_FORMATS,
} from "./dateTimeUtils"

// Generic status utility functions
export function getStatusConfig(status: StatusType): StatusConfig {
  // Check if it's an OrderStatus
  if (status in ORDER_STATUS_CONFIG) {
    return getOrderStatusConfig(status as OrderStatus)
  }
  // Check if it's a ContractStatus
  if (Object.values(ContractStatus).includes(status as ContractStatus)) {
    return getContractStatusConfig(status as ContractStatus)
  }
  // Check if it's a OfferStatus
  if (Object.values(OfferStatus).includes(status as OfferStatus)) {
    return getOfferStatusConfig(status as OfferStatus)
  }
  // Check if it's a ContractOfferStatus
  if (
    Object.values(ContractOfferStatus).includes(status as ContractOfferStatus)
  ) {
    return getContractOfferStatusConfig(status as ContractOfferStatus)
  }
  // Check if it's a ReportStatus
  if (status in REPORT_STATUS_CONFIG) {
    return getReportStatusConfig(status as ReportStatus)
  }
  // Fallback
  return {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Unknown",
    priority: 999,
    icon: HelpCircle,
    description: "Unknown status",
  }
}

// Generic status text function
export function getStatusText(status: StatusType): string {
  return getStatusConfig(status).displayText
}

// Generic badge class function
export function getStatusBadgeClass(status: StatusType): string {
  return getStatusConfig(status).badgeClass
}

// Generic icon function
export function getStatusIcon(status: StatusType): LucideIcon {
  return getStatusConfig(status).icon
}

// Generic description function
export function getStatusDescription(status: StatusType): string {
  return getStatusConfig(status).description
}
