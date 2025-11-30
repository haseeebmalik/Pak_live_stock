import {
  ContractExtensionStatus,
  ContractOfferStatus,
  ContractStatus,
} from "@package/db"
import {
  AlertTriangle,
  Ban,
  CheckCircle,
  Clock,
  FileX,
  type LucideIcon,
  Timer,
  XCircle,
} from "lucide-react"

import { formatDateTime } from "./dateTimeUtils"
// Re-use offer contract status utilities instead of duplicating here
export {
  getContractOfferStatusConfig,
  getContractOfferStatusText,
  getContractOfferBadgeClass,
  getContractOfferStatusIcon,
  getContractOfferStatusDescription,
  CONTRACT_OFFER_STATUS_FILTER_OPTIONS,
  isContractOfferStatusActive,
  isContractOfferStatusCompleted,
} from "./offerUtils"

// Contract-specific status utility functions

export interface StatusConfig {
  badgeClass: string
  textColor: string
  backgroundColor: string
  displayText: string
  priority: number // Lower number = higher priority for sorting
  icon: LucideIcon
  description: string
}

// Contract Status Configuration
export const CONTRACT_STATUS_CONFIG: Record<ContractStatus, StatusConfig> = {
  [ContractStatus.CONTRACT_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Contract submitted, awaiting acceptance",
  },
  [ContractStatus.CONTRACT_CONFIRMED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Confirmed",
    priority: 2,
    icon: CheckCircle,
    description: "Contract confirmed by both parties",
  },
  [ContractStatus.CONTRACT_ACTIVE]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Active",
    priority: 3,
    icon: CheckCircle,
    description: "Contract active, generating orders",
  },
  [ContractStatus.CONTRACT_PAUSED]: {
    badgeClass: "bg-yellow-100 text-yellow-800",
    textColor: "text-yellow-600",
    backgroundColor: "bg-yellow-50",
    displayText: "Paused",
    priority: 4,
    icon: AlertTriangle,
    description: "Contract temporarily paused",
  },
  [ContractStatus.CONTRACT_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 5,
    icon: Timer,
    description: "Contract expired before confirmation",
  },
  [ContractStatus.CONTRACT_CANCELLED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Cancelled",
    priority: 6,
    icon: XCircle,
    description: "Contract cancelled by either party",
  },
  [ContractStatus.CONTRACT_TERMINATED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Terminated",
    priority: 7,
    icon: Ban,
    description: "Contract terminated due to breach",
  },
  [ContractStatus.CONTRACT_ENDED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Ended",
    priority: 8,
    icon: FileX,
    description: "Contract ended naturally",
  },
}

// Contract Offer status utilities are re-exported from './offerUtils'

// Contract Extension Status Configuration
export const CONTRACT_EXTENSION_STATUS_CONFIG: Record<
  ContractExtensionStatus,
  StatusConfig
> = {
  [ContractExtensionStatus.CONTRACT_EXTENSION_REQUESTED]: {
    badgeClass: "bg-yellow-100 text-yellow-800",
    textColor: "text-yellow-600",
    backgroundColor: "bg-yellow-50",
    displayText: "Pending",
    priority: 1,
    icon: Clock,
    description: "Extension request submitted, awaiting response",
  },
  [ContractExtensionStatus.CONTRACT_EXTENSION_ACCEPTED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Accepted",
    priority: 2,
    icon: CheckCircle,
    description: "Extension request accepted",
  },
  [ContractExtensionStatus.CONTRACT_EXTENSION_REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Rejected",
    priority: 3,
    icon: XCircle,
    description: "Extension request rejected",
  },
  [ContractExtensionStatus.CONTRACT_EXTENSION_REQUEST_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Expired",
    priority: 4,
    icon: Timer,
    description: "Extension request expired",
  },
  [ContractExtensionStatus.CONTRACT_EXTENSION_REQUEST_WITHDRAWN]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Withdrawn",
    priority: 5,
    icon: Ban,
    description: "Extension request withdrawn",
  },
}

// Utility functions for contract status
export function getContractStatusConfig(status: ContractStatus): StatusConfig {
  return CONTRACT_STATUS_CONFIG[status]
}

export function getContractExtensionStatusConfig(
  status: ContractExtensionStatus
): StatusConfig {
  return CONTRACT_EXTENSION_STATUS_CONFIG[status]
}

// Enhanced status text functions
export function getContractStatusText(status: ContractStatus): string {
  return getContractStatusConfig(status).displayText
}

export function getContractExtensionStatusText(
  status: ContractExtensionStatus
): string {
  return getContractExtensionStatusConfig(status).displayText
}

// Badge class functions
export function getContractBadgeClass(status: ContractStatus): string {
  return getContractStatusConfig(status).badgeClass
}

export function getContractExtensionBadgeClass(
  status: ContractExtensionStatus
): string {
  return getContractExtensionStatusConfig(status).badgeClass
}

// Icon functions
export function getContractStatusIcon(status: ContractStatus): LucideIcon {
  return getContractStatusConfig(status).icon
}

export function getContractExtensionStatusIcon(
  status: ContractExtensionStatus
): LucideIcon {
  return getContractExtensionStatusConfig(status).icon
}

// Description functions
export function getContractStatusDescription(status: ContractStatus): string {
  return getContractStatusConfig(status).description
}

export function getContractExtensionStatusDescription(
  status: ContractExtensionStatus
): string {
  return getContractExtensionStatusConfig(status).description
}

// Filter options for contract status dropdowns
export const CONTRACT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: ContractStatus.CONTRACT_PENDING, label: "Pending" },
  { value: ContractStatus.CONTRACT_CONFIRMED, label: "Confirmed" },
  { value: ContractStatus.CONTRACT_ACTIVE, label: "Active" },
  { value: ContractStatus.CONTRACT_PAUSED, label: "Paused" },
  { value: ContractStatus.CONTRACT_CANCELLED, label: "Cancelled" },
  { value: ContractStatus.CONTRACT_TERMINATED, label: "Terminated" },
  { value: ContractStatus.CONTRACT_ENDED, label: "Ended" },
]

export const CONTRACT_EXTENSION_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  {
    value: ContractExtensionStatus.CONTRACT_EXTENSION_REQUESTED,
    label: "Pending",
  },
  {
    value: ContractExtensionStatus.CONTRACT_EXTENSION_ACCEPTED,
    label: "Accepted",
  },
  {
    value: ContractExtensionStatus.CONTRACT_EXTENSION_REJECTED,
    label: "Rejected",
  },
  {
    value: ContractExtensionStatus.CONTRACT_EXTENSION_REQUEST_WITHDRAWN,
    label: "Withdrawn",
  },
  {
    value: ContractExtensionStatus.CONTRACT_EXTENSION_REQUEST_EXPIRED,
    label: "Expired",
  },
]

// Helper functions to check contract status categories
export function isContractStatusActive(status: ContractStatus): boolean {
  const activeStatuses: ContractStatus[] = [
    ContractStatus.CONTRACT_ACTIVE,
    ContractStatus.CONTRACT_PAUSED,
  ]
  return activeStatuses.includes(status)
}

export function isContractStatusCompleted(status: ContractStatus): boolean {
  const completedStatuses: ContractStatus[] = [
    ContractStatus.CONTRACT_CANCELLED,
    ContractStatus.CONTRACT_EXPIRED,
    ContractStatus.CONTRACT_TERMINATED,
    ContractStatus.CONTRACT_ENDED,
  ]
  return completedStatuses.includes(status)
}

// Enhanced utilities with expiration logic
export function getEffectiveContractStatus(
  status: ContractStatus,
  expiresAtIso?: string,
  dates?: { currentEndDateIso?: string; extensionEndDateIso?: string }
): ContractStatus {
  // If already stored as ENDED, always show ENDED
  if (status === ContractStatus.CONTRACT_ENDED) {
    return ContractStatus.CONTRACT_ENDED
  }

  // 1) Pending contracts expire if not confirmed by expiresAt
  if (status === ContractStatus.CONTRACT_PENDING && expiresAtIso) {
    const now = Date.now()
    const expiresAt = new Date(expiresAtIso).getTime()
    if (now >= expiresAt) {
      return ContractStatus.CONTRACT_EXPIRED
    }
  }

  // 2) If the final end date is reached/passed, show ENDED on UI regardless of stored status
  // Applies for CONFIRMED, ACTIVE, and PAUSED states
  if (
    status === ContractStatus.CONTRACT_CONFIRMED ||
    status === ContractStatus.CONTRACT_ACTIVE ||
    status === ContractStatus.CONTRACT_PAUSED
  ) {
    // Choose the later of extensionEndDateIso and currentEndDateIso when both exist
    const finalEndIso = (() => {
      const a = dates?.extensionEndDateIso
      const b = dates?.currentEndDateIso
      if (a && b) {
        return new Date(a).getTime() >= new Date(b).getTime() ? a : b
      }
      return a || b
    })()
    if (finalEndIso) {
      const now = Date.now()
      const finalEnd = new Date(finalEndIso).getTime()
      if (now >= finalEnd) {
        return ContractStatus.CONTRACT_ENDED
      }
    }
  }

  return status
}

export function getEffectiveContractOfferStatus(
  status: ContractOfferStatus,
  expiresAtIso?: string,
  createdAtIso?: string
): ContractOfferStatus {
  if (
    status === ContractOfferStatus.CONTRACT_OFFER_PENDING &&
    expiresAtIso &&
    createdAtIso
  ) {
    const now = Date.now()
    const expiresAt = new Date(expiresAtIso).getTime()
    const createdAt = new Date(createdAtIso).getTime()

    // Check if offer is expired
    if (now >= expiresAt || createdAt >= expiresAt) {
      return ContractOfferStatus.CONTRACT_OFFER_EXPIRED
    }
  }
  return status
}

export function getEffectiveContractExtensionStatus(
  status: ContractExtensionStatus,
  expiresAtIso?: string
): ContractExtensionStatus {
  if (
    status === ContractExtensionStatus.CONTRACT_EXTENSION_REQUESTED &&
    expiresAtIso
  ) {
    const now = Date.now()
    const expiresAt = new Date(expiresAtIso).getTime()
    if (now >= expiresAt) {
      return ContractExtensionStatus.CONTRACT_EXTENSION_REQUEST_EXPIRED
    }
  }
  return status
}

// Expiration checks
export function isContractExpired(expiresAtIso?: string): boolean {
  if (!expiresAtIso) return false
  const now = Date.now()
  const expiresAt = new Date(expiresAtIso).getTime()
  return now >= expiresAt
}

// Helper function to filter out expired contracts
export function filterOutExpiredContracts<
  T extends {
    status: ContractStatus
    expiresAtIso?: string
  },
>(contracts: T[]): T[] {
  return contracts.filter((contract) => {
    // Filter out contracts with status CONTRACT_EXPIRED
    if (contract.status === ContractStatus.CONTRACT_EXPIRED) {
      return false
    }

    // Filter out contracts where expiresAtIso has been reached
    // But allow cancelled, terminated, and ended contracts to be visible
    if (contract.expiresAtIso && isContractExpired(contract.expiresAtIso)) {
      // Allow cancelled, terminated, and ended contracts to be visible even if expired
      const allowedStatuses: ContractStatus[] = [
        ContractStatus.CONTRACT_CANCELLED,
        ContractStatus.CONTRACT_TERMINATED,
        ContractStatus.CONTRACT_ENDED,
      ]
      if (!allowedStatuses.includes(contract.status)) {
        return false
      }
    }

    return true
  })
}

export function isContractOfferExpired(
  expiresAtIso?: string,
  createdAtIso?: string
): boolean {
  if (!expiresAtIso || !createdAtIso) return false
  const now = Date.now()
  const expiresAt = new Date(expiresAtIso).getTime()
  const createdAt = new Date(createdAtIso).getTime()
  return now >= expiresAt || createdAt >= expiresAt
}

export function isContractExtensionExpired(expiresAtIso?: string): boolean {
  if (!expiresAtIso) return false
  const now = Date.now()
  const expiresAt = new Date(expiresAtIso).getTime()
  return now >= expiresAt
}

// Expiration banner configurations
export interface BannerConfig {
  label: string
  timeText: string
  bannerClass: string
}

export function getContractExpirationBanner(
  status: ContractStatus,
  expiresAt?: string,
  expiresAtIso?: string
): BannerConfig | null {
  if (status !== ContractStatus.CONTRACT_PENDING || !expiresAtIso) return null

  const isExpired = isContractExpired(expiresAtIso)

  if (isExpired) {
    return {
      label: "Expired: Contract was not confirmed by",
      timeText: formatDateTime(expiresAtIso),
      bannerClass: "border-red-200 bg-red-50 text-red-700",
    }
  }

  return {
    label: "Urgent: Contract will expire if not confirmed by",
    timeText: formatDateTime(expiresAtIso),
    bannerClass: "border-orange-200 bg-orange-50 text-orange-700",
  }
}

// Note: Contract offer expiration banner is implemented in offerUtils.ts.

export function getContractExtensionExpirationBanner(
  status: ContractExtensionStatus,
  expiresAt?: string,
  expiresAtIso?: string
): BannerConfig | null {
  if (
    status !== ContractExtensionStatus.CONTRACT_EXTENSION_REQUESTED ||
    !expiresAtIso
  )
    return null

  const expired = isContractExtensionExpired(expiresAtIso)

  if (expired) {
    return {
      label: "Expired: Extension request was not accepted by",
      timeText: formatDateTime(expiresAtIso),
      bannerClass: "border-red-200 bg-red-50 text-red-700",
    }
  }

  return {
    label: "Warning: If you don't accept this request, it will expire by",
    timeText: formatDateTime(expiresAtIso),
    bannerClass: "border-orange-200 bg-orange-50 text-orange-700",
  }
}

// ======================================================
// Centralized contract extension request helpers
// ======================================================

/**
 * Determine if the UI should allow creating a new contract extension request.
 * Mirrors existing behavior used in components.
 *
 * Rules:
 * - Contract must be extendable (isExtendable === true)
 * - Contract status must be CONTRACT_ACTIVE
 * - lastOrderDeliveryDate must be provided
 * - Requests are allowed only until 24 hours before the last order delivery
 */
export function canRequestContractExtension(
  contractStatus: ContractStatus,
  lastOrderDeliveryDate?: string,
  isExtendable?: boolean
): boolean {
  if (!isExtendable) return false
  if (contractStatus !== ContractStatus.CONTRACT_ACTIVE) return false
  if (!lastOrderDeliveryDate) return false

  const now = Date.now()
  const lastDeliveryTs = new Date(lastOrderDeliveryDate).getTime()
  const deadlineTs = lastDeliveryTs - 24 * 60 * 60 * 1000

  return now <= deadlineTs
}

/**
 * Find a pending (non-expired) extension request from a list using effective status.
 */
export function getPendingContractExtension<
  T extends { status: ContractExtensionStatus; expiresAt?: string },
>(extensions: T[] | undefined): T | undefined {
  if (!extensions || extensions.length === 0) return undefined
  return extensions.find(
    (ext) =>
      getEffectiveContractExtensionStatus(ext.status, ext.expiresAt) ===
      ContractExtensionStatus.CONTRACT_EXTENSION_REQUESTED
  )
}
