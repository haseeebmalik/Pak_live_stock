/**
 * Seller Farm Utilities
 * Centralized utilities for seller farm management
 */

import type { $Enums } from "@package/db"

import { mockFarmAnalytics, mockFarms } from "../mock/sellerData"

// ============================================
// SELLER FARMS UTILS
// ============================================

export type SellerFarmStatus = "ACTIVE" | "INACTIVE" | "PENDING_VERIFICATION"

export type SellerFarmListItem = {
  id: string
  name: string
  type: $Enums.FarmType
  subType: string | null
  isVerified: boolean
  totalCapacity: string
  currentSellingCapacity: string
  totalOrders: number
  activeContracts: number
  location: string
  createdAt: string
  status: SellerFarmStatus
  ordersCompleted30d: number
  revenue30d: string
  averageOrderValue: string
  capacityUtilization: number
  lastOrderDate: string | null
}

export function getSellerFarms(): SellerFarmListItem[] {
  return mockFarms.map((farm) => {
    const analytics = mockFarmAnalytics[farm.id]
    return {
      ...farm,
      status: farm.isVerified ? "ACTIVE" : "PENDING_VERIFICATION",
      ordersCompleted30d: analytics.ordersCompleted30d || 0,
      revenue30d: analytics.revenue30d || "PKR 0",
      averageOrderValue: analytics.averageOrderValue || "PKR 0",
      capacityUtilization: analytics.capacityUtilization || 0,
      lastOrderDate: analytics.lastOrderDate || null,
    }
  })
}

export function getSellerFarmsByStatus(
  status: SellerFarmStatus
): SellerFarmListItem[] {
  return getSellerFarms().filter((farm) => farm.status === status)
}
