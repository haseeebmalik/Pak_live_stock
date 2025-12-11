/**
 * Seller Contract Utilities
 * Centralized utilities for seller contract management
 */

import type { $Enums } from "@package/db"

// ============================================
// SELLER CONTRACTS UTILS
// ============================================

export type SellerContractStatus =
  | "PENDING_OFFER"
  | "OFFER_SUBMITTED"
  | "OFFER_ACCEPTED"
  | "OFFER_REJECTED"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "CANCELLED"

export type SellerContractListItem = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  buyerLocation: string
  deliveryFrequency: string
  period: string
  pricePerUnit: string
  totalContractValue: string
  timeSlot: { startTime: string; endTime: string }
  status: SellerContractStatus
  offersCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
}

export function getSellerContracts(): SellerContractListItem[] {
  // Mock data for seller contracts - in real app this would come from API
  return [
    {
      id: "CNT-002",
      productType: "CHICKEN",
      subtype: "BROILER",
      quantity: "2,000 kg",
      buyerLocation: "DHA Phase 5, Lahore",
      deliveryFrequency: "Weekly",
      period: "3 months",
      pricePerUnit: "PKR 540/kg",
      totalContractValue: "PKR 12,960,000",
      timeSlot: { startTime: "08:00", endTime: "10:00" },
      status: "ACTIVE",
      offersCount: 5,
      ordersGenerated: 12,
      nextDelivery: "2024-01-15",
      createdAt: "2024-01-01T00:00:00Z",
    },
    {
      id: "CNT-002",
      productType: "EGG",
      subtype: "BROWN_EGGS",
      quantity: "5,000 eggs",
      buyerLocation: "Gulberg, Lahore",
      deliveryFrequency: "Weekly",
      period: "6 months",
      pricePerUnit: "PKR 20/egg",
      totalContractValue: "PKR 2,400,000",
      timeSlot: { startTime: "06:00", endTime: "08:00" },
      status: "PENDING_OFFER",
      offersCount: 3,
      ordersGenerated: 0,
      nextDelivery: "2024-01-20",
      createdAt: "2024-01-10T00:00:00Z",
      expiresAt: "2024-01-17T00:00:00Z",
      expiresAtIso: "2024-01-17T00:00:00Z",
    },
  ]
}

export function getSellerContractsByStatus(
  status: SellerContractStatus
): SellerContractListItem[] {
  return getSellerContracts().filter((contract) => contract.status === status)
}
