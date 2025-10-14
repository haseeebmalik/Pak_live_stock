/**
 * Seller Farm Utilities
 * Centralized utilities for seller farm management
 */

import type { $Enums } from "@prisma/client"

import { mockFarmAnalytics, mockFarms } from "../mock/sellerData"

// ============================================
// SELLER FARMS UTILS
// ============================================

export type SellerFarmStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED"

export type SellerFarmListItem = {
  id: string
  name: string
  type: $Enums.FarmType
  subType: string | null
  isVerified: boolean
  // Updated capacity fields based on schema
  capacityMode: "PER_DAY" | "ONE_TIME"
  capacityUnit: "KG" | "DOZEN" | "LITER"
  currentCapacity: number // Decimal from schema
  totalCapacityDaily?: number | null // For PER_DAY farms only
  totalOrders: number
  totalContracts: number
  location: {
    coordinates?: { lat: number; lng: number }
    city?: string
    province?: string
    fullAddress?: string
  } | null // JSON format as per schema
  createdAt: string
  status: SellerFarmStatus
  averageOrderValue: string
  capacityUtilization: number
  averageRating: number
  lastOrderDate: string | null
}

export function getSellerFarms(): SellerFarmListItem[] {
  return mockFarms.map((farm) => {
    const analytics = mockFarmAnalytics[farm.id]
    return {
      ...farm,
      status: farm.isVerified ? "ACTIVE" : "INACTIVE",
      totalContracts: analytics.totalContracts || 0,
      averageOrderValue: analytics.averageOrderValue || "PKR 0",
      capacityUtilization: analytics.capacityUtilization || 0,
      averageRating: analytics.averageRating || 0,
      lastOrderDate: analytics.lastOrderDate || null,
    }
  })
}

export function getSellerFarmsByStatus(
  status: SellerFarmStatus
): SellerFarmListItem[] {
  return getSellerFarms().filter((farm) => farm.status === status)
}
