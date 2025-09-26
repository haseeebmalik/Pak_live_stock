import { ContractStatus, OrderStatus } from "@package/db"

// Shared status utility functions for consistent UI across orders and contracts

export type StatusType = OrderStatus | ContractStatus

export interface StatusConfig {
  badgeClass: string
  textColor: string
  displayText: string
  priority: number // Lower number = higher priority for sorting
}

// Order Status Configuration
export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  [OrderStatus.ORDER_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    displayText: "Pending",
    priority: 1,
  },
  [OrderStatus.ORDER_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    displayText: "Expired",
    priority: 6,
  },
  [OrderStatus.ORDER_CONFIRMED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    displayText: "Confirmed",
    priority: 2,
  },
  [OrderStatus.ORDER_DISPATCHED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    displayText: "Dispatched",
    priority: 3,
  },
  [OrderStatus.ORDER_ARRIVED]: {
    badgeClass: "bg-purple-100 text-purple-800",
    textColor: "text-purple-600",
    displayText: "Arrived",
    priority: 4,
  },
  [OrderStatus.ORDER_DELIVERED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    displayText: "Delivered",
    priority: 5,
  },
  [OrderStatus.ORDER_CANCELLED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    displayText: "Cancelled",
    priority: 7,
  },
  [OrderStatus.ORDER_SCHEDULED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    displayText: "Scheduled",
    priority: 8,
  },
}

// Contract Status Configuration
export const CONTRACT_STATUS_CONFIG: Record<ContractStatus, StatusConfig> = {
  [ContractStatus.CONTRACT_PENDING]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    displayText: "Pending",
    priority: 1,
  },
  [ContractStatus.CONTRACT_CONFIRMED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    displayText: "Confirmed",
    priority: 2,
  },
  [ContractStatus.CONTRACT_ACTIVE]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    displayText: "Active",
    priority: 3,
  },
  [ContractStatus.CONTRACT_PAUSED]: {
    badgeClass: "bg-yellow-100 text-yellow-800",
    textColor: "text-yellow-600",
    displayText: "Paused",
    priority: 4,
  },
  [ContractStatus.CONTRACT_EXPIRED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    displayText: "Expired",
    priority: 5,
  },
  [ContractStatus.CONTRACT_CANCELLED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    displayText: "Cancelled",
    priority: 6,
  },
  [ContractStatus.CONTRACT_TERMINATED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    displayText: "Terminated",
    priority: 7,
  },
  [ContractStatus.CONTRACT_ENDED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    displayText: "Ended",
    priority: 8,
  },
}

// Utility functions
export function getOrderStatusConfig(status: OrderStatus): StatusConfig {
  return ORDER_STATUS_CONFIG[status]
}

export function getContractStatusConfig(status: ContractStatus): StatusConfig {
  return CONTRACT_STATUS_CONFIG[status]
}

export function getStatusConfig(status: StatusType): StatusConfig {
  // Check if it's an OrderStatus
  if (status in ORDER_STATUS_CONFIG) {
    return getOrderStatusConfig(status as OrderStatus)
  }
  // Check if it's a ContractStatus
  if (status in CONTRACT_STATUS_CONFIG) {
    return getContractStatusConfig(status as ContractStatus)
  }
  // Fallback
  return {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    displayText: "Unknown",
    priority: 999,
  }
}

// Enhanced status text for orders with bid context
export function getOrderStatusText(status: OrderStatus): string {
  // Always show the real status text; auxiliary bid info is shown as a separate tag in UI
  return getOrderStatusConfig(status).displayText
}

// Enhanced status text for contracts with bid context
export function getContractStatusText(status: ContractStatus): string {
  // Always show the real status text; auxiliary bid info is shown as a separate tag in UI
  return getContractStatusConfig(status).displayText
}

// Badge class for orders with bid context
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

// Badge class for contracts with bid context
export function getContractBadgeClass(status: ContractStatus): string {
  if (status === ContractStatus.CONTRACT_PENDING) {
    return "bg-gray-100 text-gray-800"
  }
  return getContractStatusConfig(status).badgeClass
}

// Filter options for status dropdowns
export const ORDER_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: OrderStatus.ORDER_PENDING, label: "Pending" },
  { value: OrderStatus.ORDER_CONFIRMED, label: "Confirmed" },
  { value: OrderStatus.ORDER_DISPATCHED, label: "Dispatched" },
  { value: OrderStatus.ORDER_DELIVERED, label: "Delivered" },
  { value: OrderStatus.ORDER_CANCELLED, label: "Cancelled" },
  { value: OrderStatus.ORDER_EXPIRED, label: "Expired" },
]

export const CONTRACT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: ContractStatus.CONTRACT_PENDING, label: "Pending" },
  { value: ContractStatus.CONTRACT_CONFIRMED, label: "Confirmed" },
  { value: ContractStatus.CONTRACT_ACTIVE, label: "Active" },
  { value: ContractStatus.CONTRACT_PAUSED, label: "Paused" },
  { value: ContractStatus.CONTRACT_CANCELLED, label: "Cancelled" },
  { value: ContractStatus.CONTRACT_EXPIRED, label: "Expired" },
  { value: ContractStatus.CONTRACT_TERMINATED, label: "Terminated" },
]
