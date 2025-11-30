/**
 * Seller Order Types
 * Type definitions for seller order management
 */

import type { SellerOrderStatus } from "./sellerOrderStatus"
import type { $Enums } from "@package/db"

export type SellerOrderListItem = {
  // Core Order fields (matching schema)
  id: string
  buyerId: string
  farmId: string
  contractId?: string
  productType: $Enums.FarmType
  quantity: { unit: string; value: number } // JSON format as per schema
  pricePerUnit?: number
  totalAmount?: number
  status: $Enums.OrderStatus
  deliveryLocation: {
    coordinates: { lat: number; lng: number }
    googleMapsUrl: string
    fullAddress: string
  } // JSON format as per schema
  deliveryDate: string // ISO string for mock, but schema uses DateTime
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  } // JSON format as per schema
  hasOwnVehicle: boolean
  expiresAt?: string // ISO string for mock, but schema uses DateTime
  isRecurringOrder: boolean
  contractOrderSeq?: number
  autoConfirm: boolean
  autoConfirmAt?: string // ISO string for mock, but schema uses DateTime
  adminNotes?: string
  createdAt: string // ISO string for mock, but schema uses DateTime
  updatedAt: string // ISO string for mock, but schema uses DateTime

  // Related data (populated via joins)
  buyer: {
    id: string
    name: string
    email: string
    phone?: string
  }
  farm: {
    id: string
    name: string
    type: $Enums.FarmType
    subType?: string
    ownerId: string
  }

  // Calculated fields for UI
  offersCount: number
  potentialEarnings: string // Formatted string for display
  totalAmountFormatted: string // Formatted string for display

  // Offer-related fields for seller experience
  hasMyOffer: boolean
  myOfferStatus:
    | "NO_OFFER"
    | "OFFER_SENT"
    | "OFFER_PENDING"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "OFFER_COUNTERED"
    | "OFFER_EXPIRED"
    | "OFFER_WITHDRAWN"
  myOfferAmount?: number
  myOfferPricePerUnit?: number
  hasCounterOffer: boolean
  counterOfferAmount?: number
  counterOfferPricePerUnit?: number
  offerExpiresAt?: string
  isOfferUrgent: boolean

  // UI-specific fields (derived from related data)
  buyerName: string // From buyer.name
  buyerPhone: string // From buyer.phone
  buyerLocation: string // From deliveryLocation.fullAddress
  productSubtype: string // From farm.subType
  quantityFormatted: string // Formatted from quantity JSON
  deliveryDateFormatted: string // Formatted from deliveryDate
  deliveryTimeSlotFormatted: { startTime: string; endTime: string } // Simplified for UI
  // Transport provider information
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  // Derived list tag fields (offer-aware)
  listTagLabel?: string
  listTagClass?: string
  listTagHint?: string
}

export type SellerOrderDisplayInput = {
  id: string
  status: SellerOrderStatus | $Enums.OrderStatus
  myOfferStatus:
    | SellerOrderListItem["myOfferStatus"]
    | "NO_OFFER"
    | "OFFER_SENT"
    | "OFFER_PENDING"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "OFFER_COUNTERED"
    | "OFFER_EXPIRED"
    | "OFFER_WITHDRAWN"

  offerExpiresAt?: string
  expiresAt?: string
  createdAt: string
  hasOwnVehicle?: boolean
}

// Status filter options for seller orders
export const SELLER_ORDER_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Orders" },
  { value: "ORDER_CONFIRMED", label: "Confirmed" },
  { value: "ORDER_DISPATCHED", label: "Dispatched" },
  { value: "ORDER_DELIVERED", label: "Delivered" },
  { value: "ORDER_ARRIVED", label: "Reached" },
  { value: "ORDER_PENDING", label: "Pending" },
] as const

// Status filter options for seller contracts
export const SELLER_CONTRACT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Contracts" },
  { value: "OFFER_SENT", label: "Offer Sent" },
  { value: "BUYER_COUNTER", label: "Buyer's Counter" },
  { value: "OFFER_ACCEPTED", label: "Confirmed" },
  { value: "ACTIVE", label: "Active" },
  { value: "PAUSED", label: "Paused" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "TERMINATED", label: "Terminated" },
  { value: "Ended", label: "Ended" },
] as const
