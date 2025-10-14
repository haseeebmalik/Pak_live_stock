/**
 * Mock data for Buyer Dashboard
 * Includes buyer metrics and buyer-specific analytics
 */

// import type { $Enums } from "@prisma/client"

import { addDays, MOCK_ANCHOR_DATE } from "./time"

// ============================================
// BUYER METRICS MOCK DATA
// ============================================

export type BuyerMetrics = {
  userId: string
  createdAt: string

  // Order metrics
  totalOrdersPlaced: number
  totalOrdersCompleted: number
  totalOrdersCancelled: number
  totalSpent: string
  averageOrderValue: string

  // Contract metrics
  totalContractsCreated: number
  activeContracts: number
  completedContracts: number
  totalContractValue: string

  // Recent activity
  lastOrderDate: string | null
  lastContractDate: string | null

  // Performance metrics
  onTimeDeliveryRate: number
  averageSellerRating: number
  totalReviewsGiven: number

  // Savings and efficiency
  totalSavings: string // From contracts vs individual orders
  preferredDeliveryTime: string
  mostOrderedProduct: string

  // Status breakdown
  pendingOrders: number
  confirmedOrders: number
  dispatchedOrders: number
  deliveredOrders: number
}

const base = MOCK_ANCHOR_DATE

export const mockBuyerMetrics: BuyerMetrics = {
  userId: "buyer-001",
  createdAt: addDays(base, -365).toISOString(),

  // Order metrics
  totalOrdersPlaced: 47,
  totalOrdersCompleted: 42,
  totalOrdersCancelled: 3,
  totalSpent: "PKR 1,250,000",
  averageOrderValue: "PKR 29,761",

  // Contract metrics
  totalContractsCreated: 8,
  activeContracts: 3,
  completedContracts: 5,
  totalContractValue: "PKR 850,000",

  // Recent activity
  lastOrderDate: addDays(base, -2).toISOString(),
  lastContractDate: addDays(base, -5).toISOString(),

  // Performance metrics
  onTimeDeliveryRate: 89.3,
  averageSellerRating: 4.2,
  totalReviewsGiven: 38,

  // Savings and efficiency
  totalSavings: "PKR 125,000",
  preferredDeliveryTime: "Morning (8-10 AM)",
  mostOrderedProduct: "Fresh Eggs",

  // Status breakdown
  pendingOrders: 2,
  confirmedOrders: 1,
  dispatchedOrders: 1,
  deliveredOrders: 42,
}

// ============================================
// BUYER ACTIVITY SUMMARY
// ============================================

export type BuyerActivitySummary = {
  recentOrders: number
  recentContracts: number
  upcomingDeliveries: number
  pendingPayments: number
  totalActiveOrders: number
}

export const mockBuyerActivitySummary: BuyerActivitySummary = {
  recentOrders: 3,
  recentContracts: 1,
  upcomingDeliveries: 2,
  pendingPayments: 0,
  totalActiveOrders: 4,
}
