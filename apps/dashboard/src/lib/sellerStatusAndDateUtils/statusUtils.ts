/**
 * Seller Status Utilities
 * Centralized utilities for seller status management and formatting
 */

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

    // Farm statuses
    FARM_ACTIVE: "text-green-600 bg-green-50",
    INACTIVE: "text-gray-600 bg-gray-50",
    PENDING_VERIFICATION: "text-yellow-600 bg-yellow-50",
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

    // Farm statuses
    FARM_ACTIVE: "Active",
    INACTIVE: "Inactive",
    PENDING_VERIFICATION: "Pending Verification",
  }

  return statusLabels[status] || status
}

// Enhanced status labels with encouraging messages for sellers
// Removed unused: getSellerStatusLabelWithMessage

// ============================================
// SELLER ORDER UTILITIES
// ============================================
