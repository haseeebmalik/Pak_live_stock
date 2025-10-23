/* eslint-disable max-lines */
/**
 * Mock data for Seller Dashboard
 * Includes seller metrics, farms, and seller-specific orders
 */

import type { $Enums } from "@prisma/client"

import {
  formatPkr,
  getLevelRequirementsForAnalytics,
} from "@/lib/env/levelCriteria"

import { addDays, MOCK_ANCHOR_DATE, ymd, ymdHm } from "./time"

// ============================================
// SELLER METRICS MOCK DATA
// ============================================

export type SellerMetrics = {
  userId: string
  sellerLevel: $Enums.SellerLevel
  createdAt: string
  lastEvaluatedAt: string | null
  nextEvaluationDate: string
  evaluationCycle: number

  // 60-day metrics
  ordersCompleted60d: number
  earnings60d: string
  averageRating60d: number
  onTimeDeliveryRate60d: number

  // Lifetime metrics
  lifetimeOrders: number
  lifetimeEarnings: string
  lifetimeRating: number
  lifetimeContractsCompleted: number

  // Report tracking
  reportedOrdersLast30Days: number
  lastReportedAt: string | null

  // Progress toward next level (calculated)
  progressToNextLevel: {
    currentLevel: $Enums.SellerLevel
    nextLevel: $Enums.SellerLevel | null
    requirements: {
      ordersCompleted: { current: number; required: number; met: boolean }
      earnings: { current: string; required: string; met: boolean }
      rating: { current: number; required: number; met: boolean }
      onTimeDelivery: { current: number; required: number; met: boolean }
      reports: { current: number; maxAllowed: number; met: boolean }
    }
    overallProgress: number // 0-100
  }
}

const base = MOCK_ANCHOR_DATE

// Get level requirements from environment variables
const levelRequirements = getLevelRequirementsForAnalytics()

// Calculate progress requirements based on environment variables
const calculateProgressRequirements = () => {
  const currentLevel = "LEVEL_1"
  const nextLevel = "LEVEL_2"
  const nextLevelReq = levelRequirements[nextLevel]

  // Mock current performance
  const currentOrders = 45
  const currentEarnings = 6890000 // PKR 6.89M (total earnings)
  const currentRating = 4.7
  const currentOnTimeDelivery = 93.2
  const currentReports = 1

  return {
    currentLevel: currentLevel as $Enums.SellerLevel,
    nextLevel: nextLevel as $Enums.SellerLevel,
    requirements: {
      ordersCompleted: {
        current: currentOrders,
        required: nextLevelReq.requirements.ordersCompleted60d,
        met: currentOrders >= nextLevelReq.requirements.ordersCompleted60d,
      },
      earnings: {
        current: formatPkr(currentEarnings),
        required: formatPkr(nextLevelReq.requirements.earnings60d),
        met: currentEarnings >= nextLevelReq.requirements.earnings60d,
      },
      rating: {
        current: currentRating,
        required: nextLevelReq.requirements.averageRating60d,
        met: currentRating >= nextLevelReq.requirements.averageRating60d,
      },
      onTimeDelivery: {
        current: currentOnTimeDelivery,
        required: nextLevelReq.requirements.onTimeDeliveryRate60d,
        met:
          currentOnTimeDelivery >=
          nextLevelReq.requirements.onTimeDeliveryRate60d,
      },
      reports: {
        current: currentReports,
        maxAllowed: nextLevelReq.requirements.maxReports30d,
        met: currentReports <= nextLevelReq.requirements.maxReports30d,
      },
    },
    overallProgress: Math.round(
      (Object.values({
        ordersCompleted:
          currentOrders >= nextLevelReq.requirements.ordersCompleted60d,
        earnings: currentEarnings >= nextLevelReq.requirements.earnings60d,
        rating: currentRating >= nextLevelReq.requirements.averageRating60d,
        onTimeDelivery:
          currentOnTimeDelivery >=
          nextLevelReq.requirements.onTimeDeliveryRate60d,
        reports: currentReports <= nextLevelReq.requirements.maxReports30d,
      }).filter(Boolean).length /
        5) *
        100
    ),
  }
}

// Performance chart data for analytics
export const mockPerformanceData = Array.from({ length: 12 }, (_, i) => {
  const date = addDays(base, -330 + i * 30)
  const monthName = date.toLocaleDateString("en-US", { month: "short" })

  return {
    name: monthName,
    orders: 25 + i * 2 + Math.floor(Math.random() * 10), // More stable data
    earnings: 400000 + i * 50000 + Math.floor(Math.random() * 200000),
    rating: Number((4.2 + Math.random() * 0.6).toFixed(1)),
    onTimeDelivery: Number((85 + Math.random() * 10 + i * 0.5).toFixed(1)),
  }
})

export const mockSellerMetrics: SellerMetrics = {
  userId: "seller-001",
  sellerLevel: "LEVEL_1",
  createdAt: addDays(base, -180).toISOString(),
  lastEvaluatedAt: addDays(base, -30).toISOString(),
  nextEvaluationDate: addDays(base, 30).toISOString(),
  evaluationCycle: 2,

  // 60-day window metrics
  ordersCompleted60d: 45,
  earnings60d: "PKR 6,890,000", // Using total earnings for consistency
  averageRating60d: 4.7,
  onTimeDeliveryRate60d: 93.2,

  // Lifetime metrics
  lifetimeOrders: 128,
  lifetimeEarnings: "PKR 6,890,000",
  lifetimeRating: 4.6,
  lifetimeContractsCompleted: 15,

  // Reports
  reportedOrdersLast30Days: 1,
  lastReportedAt: addDays(base, -15).toISOString(),

  // Progress calculation using environment variables
  progressToNextLevel: calculateProgressRequirements(),
}

// ============================================
// FARM MOCK DATA
// ============================================

export type FarmListItem = {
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
  activeContracts: number
  location: {
    coordinates?: { lat: number; lng: number }
    city?: string
    province?: string
    fullAddress?: string
  } | null // JSON format as per schema
  createdAt: string
  lastAddressUpdate?: string // Track when address was last updated
}

export type FarmAnalytics = FarmListItem & {
  // Performance metrics
  averageOrderValue: string

  // Order status breakdown
  pendingOrders: number
  confirmedOrders: number
  dispatchedOrders: number

  // Contract metrics
  totalContracts: number
  activeContractsValue: string

  // Capacity utilization
  capacityUtilization: number // percentage

  // Rating
  averageRating: number

  // Recent activity
  lastOrderDate: string | null
  lastCapacityUpdate: string | null
}

export const mockFarms: FarmListItem[] = [
  {
    id: "FARM-001",
    name: "Green Valley Poultry Farm",
    type: "CHICKEN",
    subType: "BROILER",
    isVerified: true,
    capacityMode: "ONE_TIME", // Chicken farms have finite stock
    capacityUnit: "KG",
    currentCapacity: 3500, // Available stock in kg
    totalOrders: 87,
    activeContracts: 3,
    location: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      city: "Lahore",
      province: "Punjab",
      fullAddress: "Green Valley Poultry Farm, Lahore, Punjab, Pakistan",
    },
    createdAt: addDays(base, -180).toISOString(),
    lastAddressUpdate: addDays(base, -15).toISOString(), // Updated 15 days ago
  },
  {
    id: "FARM-002",
    name: "Sunrise Egg Farm",
    type: "EGG",
    subType: "BROWN_EGGS",
    isVerified: true,
    capacityMode: "PER_DAY", // Egg farms have daily capacity
    capacityUnit: "DOZEN",
    currentCapacity: 800, // Current daily capacity in dozens
    totalCapacityDaily: 1000, // Total daily capacity in dozens
    totalOrders: 45,
    activeContracts: 2,
    location: {
      coordinates: { lat: 31.4504, lng: 73.1356 },
      city: "Faisalabad",
      province: "Punjab",
      fullAddress: "Sunrise Egg Farm, Faisalabad, Punjab, Pakistan",
    },
    createdAt: addDays(base, -90).toISOString(),
    lastAddressUpdate: addDays(base, -45).toISOString(), // Updated 45 days ago
  },
  {
    id: "FARM-003",
    name: "Mountain View Dairy",
    type: "MILK",
    subType: "BUFFALO_MILK",
    isVerified: false,
    capacityMode: "PER_DAY", // Milk farms have daily capacity
    capacityUnit: "LITER",
    currentCapacity: 600, // Current daily capacity in liters
    totalCapacityDaily: 800, // Total daily capacity in liters
    totalOrders: 12,
    activeContracts: 1,
    location: {
      coordinates: { lat: 33.6844, lng: 73.0479 },
      city: "Islamabad",
      province: "Federal",
      fullAddress: "Mountain View Dairy, Islamabad, Pakistan",
    },
    createdAt: addDays(base, -30).toISOString(),
    lastAddressUpdate: addDays(base, -5).toISOString(), // Updated 5 days ago (within 30 days)
  },
]

export const mockFarmAnalytics: Record<string, FarmAnalytics> = {
  "FARM-001": {
    ...mockFarms[0]!,
    averageOrderValue: "PKR 60,000",
    pendingOrders: 3,
    confirmedOrders: 2,
    dispatchedOrders: 1,
    totalContracts: 5,
    activeContractsValue: "PKR 4,500,000",
    capacityUtilization: 70,
    averageRating: 4.7,
    lastOrderDate: addDays(base, -1).toISOString(),
    lastCapacityUpdate: addDays(base, -7).toISOString(),
  },
  "FARM-002": {
    ...mockFarms[1]!,
    averageOrderValue: "PKR 30,000",
    pendingOrders: 2,
    confirmedOrders: 1,
    dispatchedOrders: 0,
    totalContracts: 3,
    activeContractsValue: "PKR 1,200,000",
    capacityUtilization: 80,
    averageRating: 4.5,
    lastOrderDate: addDays(base, -2).toISOString(),
    lastCapacityUpdate: addDays(base, -14).toISOString(),
  },
  "FARM-003": {
    ...mockFarms[2]!,
    averageOrderValue: "PKR 30,000",
    pendingOrders: 1,
    confirmedOrders: 0,
    dispatchedOrders: 0,
    totalContracts: 1,
    activeContractsValue: "PKR 360,000",
    capacityUtilization: 75,
    averageRating: 4.2,
    lastOrderDate: addDays(base, -5).toISOString(),
    lastCapacityUpdate: null,
  },
}

// ============================================
// SELLER PENDING ORDERS
// ============================================

export type SellerPendingOrder = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  buyerLocation: string
  deliveryDate: string
  deliveryTimeSlot: { startTime: string; endTime: string }
  hasOwnVehicle: boolean
  createdAt: string
  expiresAt: string
  expiresAtIso: string
  bidsCount: number
  myBidStatus: "NO_BID" | "PENDING" | "COUNTERED" | "REJECTED"
  potentialEarnings: string
  isRecurringOrder: boolean
  contractId?: string
}

export const mockSellerPendingOrders: SellerPendingOrder[] = [
  {
    id: "ORD-2001",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "1,500 kg",
    buyerLocation: "DHA Phase 5, Lahore",
    deliveryDate: ymd(addDays(base, 3)),
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00" },
    hasOwnVehicle: false,
    createdAt: addDays(base, -1).toISOString(),
    expiresAt: ymdHm(addDays(base, 0.5)),
    expiresAtIso: addDays(base, 0.5).toISOString(),
    bidsCount: 3,
    myBidStatus: "NO_BID",
    potentialEarnings: "PKR 810,000",
    isRecurringOrder: false,
  },
  {
    id: "ORD-2002",
    productType: "EGG",
    subtype: "WHITE_EGGS",
    quantity: "5,000 eggs",
    buyerLocation: "Gulberg, Lahore",
    deliveryDate: ymd(addDays(base, 2)),
    deliveryTimeSlot: { startTime: "06:00", endTime: "08:00" },
    hasOwnVehicle: true,
    createdAt: addDays(base, -0.5).toISOString(),
    expiresAt: ymdHm(addDays(base, 0.8)),
    expiresAtIso: addDays(base, 0.8).toISOString(),
    bidsCount: 5,
    myBidStatus: "PENDING",
    potentialEarnings: "PKR 100,000",
    isRecurringOrder: false,
  },
  {
    id: "ORD-2003",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "800 kg",
    buyerLocation: "Model Town, Lahore",
    deliveryDate: ymd(addDays(base, 1)),
    deliveryTimeSlot: { startTime: "10:00", endTime: "12:00" },
    hasOwnVehicle: false,
    createdAt: addDays(base, -2).toISOString(),
    expiresAt: ymdHm(addDays(base, -1)),
    expiresAtIso: addDays(base, -1).toISOString(),
    bidsCount: 7,
    myBidStatus: "COUNTERED",
    potentialEarnings: "PKR 432,000",
    isRecurringOrder: false,
  },
  {
    id: "ORD-2004",
    productType: "MILK",
    subtype: "BUFFALO_MILK",
    quantity: "300 liters",
    buyerLocation: "F-7, Islamabad",
    deliveryDate: ymd(addDays(base, 4)),
    deliveryTimeSlot: { startTime: "05:00", endTime: "07:00" },
    hasOwnVehicle: true,
    createdAt: addDays(base, 0).toISOString(),
    expiresAt: ymdHm(addDays(base, 1)),
    expiresAtIso: addDays(base, 1).toISOString(),
    bidsCount: 2,
    myBidStatus: "NO_BID",
    potentialEarnings: "PKR 54,000",
    isRecurringOrder: false,
  },
  {
    id: "ORD-2005",
    productType: "EGG",
    subtype: "BROWN_EGGS",
    quantity: "3,000 eggs",
    buyerLocation: "Bahria Town, Lahore",
    deliveryDate: ymd(addDays(base, 2)),
    deliveryTimeSlot: { startTime: "07:00", endTime: "09:00" },
    hasOwnVehicle: false,
    createdAt: addDays(base, -0.3).toISOString(),
    expiresAt: ymdHm(addDays(base, 0.7)),
    expiresAtIso: addDays(base, 0.7).toISOString(),
    bidsCount: 4,
    myBidStatus: "NO_BID",
    potentialEarnings: "PKR 72,000",
    isRecurringOrder: true,
    contractId: "CNT-401",
  },
]

// ============================================
// SELLER ORDERS (ORDERS SELLER IS INVOLVED IN)
// Schema-compliant structure matching Prisma models
// ============================================

export type SellerOrder = {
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

  // Tracking timestamp fields (for UI tracking component)
  confirmedAt?: string
  dispatchedAt?: string
  arrivedAt?: string
  deliveredAt?: string
  cancelledAt?: string
  cancelledAtStage?: string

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
  bidsCount: number
  potentialEarnings: string // Formatted string for display
  totalAmountFormatted: string // Formatted string for display

  // Bid-related fields for seller experience
  hasMyBid: boolean
  myBidStatus:
    | "NO_BID"
    | "BID_SENT"
    | "BID_PENDING"
    | "BID_ACCEPTED"
    | "BID_REJECTED"
    | "BID_COUNTERED"
    | "BID_EXPIRED"
    | "BID_WITHDRAWN"
  myBidAmount?: number
  myBidPricePerUnit?: number
  myBidDeliveryDate?: string
  myBidDeliveryTimeSlot?: {
    startTime: string
    endTime: string
    timezone: string
  }
  myBidTransportOffer?: boolean
  myBidFuelContribution?: number
  myBidNotes?: string
  myBidExpiresAt?: string
  hasCounterOffer: boolean
  counterOfferAmount?: number
  counterOfferPricePerUnit?: number
  bidExpiresAt?: string
  isBidUrgent: boolean

  // UI-specific fields (derived from related data)
  buyerName: string // From buyer.name
  buyerPhone: string // From buyer.phone
  buyerLocation: string // From deliveryLocation.fullAddress
  productSubtype: string // From farm.subType
  quantityFormatted: string // Formatted from quantity JSON
  deliveryDateFormatted: string // Formatted from deliveryDate
  deliveryTimeSlotFormatted: { startTime: string; endTime: string } // Simplified for UI
  hasReview?: boolean // Whether seller has reviewed this order
  // Transport provider information
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  whatsappLocationLink?: string
  // Weight range for chicken products (matches schema field)
  weightRangeInKgPerUnit?: string
  // Egg size for egg products (matches schema enum)
  eggSize?: $Enums.EggSize
  eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS"
  eggSubtype?: string
}

export const mockSellerOrders: SellerOrder[] = [
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3001",
    buyerId: "USER-1001",
    farmId: "FARM-101",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 1200 },
    pricePerUnit: 540,
    totalAmount: 648000,
    status: "ORDER_CONFIRMED",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "DHA Phase 2, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 1).toISOString(),
    deliveryTimeSlot: {
      startTime: "08:00",
      endTime: "10:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 0.5).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -2).toISOString(),
    updatedAt: addDays(base, -1).toISOString(),

    // Tracking timestamp fields
    confirmedAt: addDays(base, -1.5).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1001",
      name: "Ahmed Ali",
      email: "ahmed.ali@example.com",
      phone: "+92-300-1234567",
    },
    farm: {
      id: "FARM-101",
      name: "Al-Noor Poultry Farm",
      type: "CHICKEN",
      subType: "BROILER",
      ownerId: "USER-2001",
    },

    // Calculated fields for UI
    bidsCount: 5,
    potentialEarnings: "PKR 648,000",
    totalAmountFormatted: "PKR 648,000",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_ACCEPTED",
    myBidAmount: 648000,
    myBidPricePerUnit: 540,
    hasCounterOffer: false,
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Ahmed Ali",
    buyerPhone: "+92-300-1234567",
    buyerLocation: "DHA Phase 2, Lahore",
    productSubtype: "BROILER",
    quantityFormatted: "1,200 kg",
    deliveryDateFormatted: ymd(addDays(base, 1)),
    deliveryTimeSlotFormatted: { startTime: "08:00", endTime: "10:00" },
    weightRangeInKgPerUnit: "2-3",
    // Transport provider information
    driverName: "Muhammad Hassan",
    driverPhone: "+92-301-9876543",
    vehicleNumber: "LHR-1234",
  },
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3002",
    buyerId: "USER-1002",
    farmId: "FARM-102",
    productType: "EGG",
    quantity: { unit: "dozen", value: 208 }, // 2500 eggs = ~208 dozen
    pricePerUnit: 24,
    totalAmount: 60000,
    status: "ORDER_DISPATCHED",
    deliveryLocation: {
      coordinates: { lat: 31.5497, lng: 74.3436 },
      googleMapsUrl: "https://maps.google.com/?q=31.5497,74.3436",
      fullAddress: "Gulberg, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 0).toISOString(),
    deliveryTimeSlot: {
      startTime: "06:00",
      endTime: "08:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, 0.2).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -1).toISOString(),
    updatedAt: addDays(base, -0.5).toISOString(),

    // Tracking timestamp fields
    confirmedAt: addDays(base, -0.8).toISOString(),
    dispatchedAt: addDays(base, -0.5).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1002",
      name: "Fatima Khan",
      email: "fatima.khan@example.com",
      phone: "+92-301-2345678",
    },
    farm: {
      id: "FARM-102",
      name: "Green Valley Farms",
      type: "EGG",
      subType: "BROWN_EGGS",
      ownerId: "USER-2002",
    },

    // Calculated fields for UI
    bidsCount: 3,
    potentialEarnings: "PKR 60,000",
    totalAmountFormatted: "PKR 60,000",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_ACCEPTED",
    myBidAmount: 60000,
    myBidPricePerUnit: 24,
    hasCounterOffer: false,
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Fatima Khan",
    buyerPhone: "+92-301-2345678",
    buyerLocation: "Gulberg, Lahore",
    productSubtype: "BROWN_EGGS",
    quantityFormatted: "2,500 eggs",
    // Transport provider information
    driverName: "Ali Raza",
    driverPhone: "+92-302-3456789",
    vehicleNumber: "LHR-5678",
    whatsappLocationLink: "https://wa.me/923023456789",
    deliveryDateFormatted: ymd(addDays(base, 0)),
    deliveryTimeSlotFormatted: { startTime: "06:00", endTime: "08:00" },
    eggSize: "MEDIUM",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "POULTRY_LAYER",
  },
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3003",
    buyerId: "USER-1003",
    farmId: "FARM-103",
    productType: "MILK",
    quantity: { unit: "liters", value: 150 },
    pricePerUnit: 180,
    totalAmount: 27000,
    status: "ORDER_DELIVERED",
    deliveryLocation: {
      coordinates: { lat: 33.6844, lng: 73.0479 },
      googleMapsUrl: "https://maps.google.com/?q=33.6844,73.0479",
      fullAddress: "F-8, Islamabad, Pakistan",
    },
    deliveryDate: addDays(base, -1).toISOString(),
    deliveryTimeSlot: {
      startTime: "05:00",
      endTime: "07:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, -1.5).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -3).toISOString(),
    updatedAt: addDays(base, -1).toISOString(),

    // Tracking timestamp fields
    confirmedAt: addDays(base, -2.5).toISOString(),
    dispatchedAt: addDays(base, -2).toISOString(),
    arrivedAt: addDays(base, -1.5).toISOString(),
    deliveredAt: addDays(base, -1).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1003",
      name: "Hassan Raza",
      email: "hassan.raza@example.com",
      phone: "+92-302-3456789",
    },
    farm: {
      id: "FARM-103",
      name: "Fresh Dairy Farm",
      type: "MILK",
      subType: "BUFFALO_MILK",
      ownerId: "USER-2003",
    },

    // Calculated fields for UI
    bidsCount: 4,
    potentialEarnings: "PKR 27,000",
    totalAmountFormatted: "PKR 27,000",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_ACCEPTED",
    myBidAmount: 27000,
    myBidPricePerUnit: 180,
    hasCounterOffer: false,
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Hassan Raza",
    buyerPhone: "+92-302-3456789",
    buyerLocation: "F-8, Islamabad",
    productSubtype: "BUFFALO_MILK",
    quantityFormatted: "150 liters",
    // Transport provider information
    driverName: "Muhammad Usman",
    driverPhone: "+92-303-4567890",
    vehicleNumber: "ISB-9876",
    deliveryDateFormatted: ymd(addDays(base, -1)),
    deliveryTimeSlotFormatted: { startTime: "05:00", endTime: "07:00" },
  },
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3004",
    buyerId: "USER-1004",
    farmId: "FARM-104",
    contractId: "CNT-501",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 800 },
    pricePerUnit: 540,
    totalAmount: 432000,
    status: "ORDER_ARRIVED",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Model Town, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, -2).toISOString(),
    deliveryTimeSlot: {
      startTime: "10:00",
      endTime: "12:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, -2.5).toISOString(),
    isRecurringOrder: true,
    contractOrderSeq: 1,
    autoConfirm: false,
    createdAt: addDays(base, -4).toISOString(),
    updatedAt: addDays(base, -2).toISOString(),

    // Tracking timestamp fields
    confirmedAt: addDays(base, -3.5).toISOString(),
    dispatchedAt: addDays(base, -3).toISOString(),
    arrivedAt: addDays(base, -2).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1004",
      name: "Sara Ahmed",
      email: "sara.ahmed@example.com",
      phone: "+92-303-4567890",
    },
    farm: {
      id: "FARM-104",
      name: "Premium Poultry Farm",
      type: "CHICKEN",
      subType: "BROILER",
      ownerId: "USER-2004",
    },

    // Calculated fields for UI
    bidsCount: 6,
    potentialEarnings: "PKR 432,000",
    totalAmountFormatted: "PKR 432,000",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_ACCEPTED",
    myBidAmount: 432000,
    myBidPricePerUnit: 540,
    hasCounterOffer: false,
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Sara Ahmed",
    buyerPhone: "+92-303-4567890",
    buyerLocation: "Model Town, Lahore",
    productSubtype: "BROILER",
    quantityFormatted: "800 kg",
    deliveryDateFormatted: ymd(addDays(base, -2)),
    deliveryTimeSlotFormatted: { startTime: "10:00", endTime: "12:00" },
    weightRangeInKgPerUnit: "1-2",
    // Transport provider information
    driverName: "Ahmed Khan",
    driverPhone: "+92-304-1234567",
    vehicleNumber: "LHR-9876",
  },
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3005",
    buyerId: "USER-1005",
    farmId: "FARM-105",
    productType: "EGG",
    quantity: { unit: "dozen", value: 150 },
    pricePerUnit: 24,
    totalAmount: 43200,
    status: "ORDER_CONFIRMED",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Bahria Town, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "07:00",
      endTime: "09:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 1).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -1).toISOString(),
    updatedAt: addDays(base, -0.5).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1005",
      name: "Omar Sheikh",
      email: "omar.sheikh@example.com",
      phone: "+92-304-5678901",
    },
    farm: {
      id: "FARM-105",
      name: "Golden Eggs Farm",
      type: "EGG",
      subType: "GOLDEN",
      ownerId: "USER-2005",
    },

    // Calculated fields for UI
    bidsCount: 2,
    potentialEarnings: "PKR 43,200",
    totalAmountFormatted: "PKR 43,200",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_SENT",
    myBidAmount: 43200,
    myBidPricePerUnit: 24,
    hasCounterOffer: false,
    bidExpiresAt: addDays(base, 1).toISOString(),
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Omar Sheikh",
    buyerPhone: "+92-304-5678901",
    buyerLocation: "Bahria Town, Lahore",
    productSubtype: "GOLDEN",
    quantityFormatted: "1,800 eggs",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "07:00", endTime: "09:00" },
    eggSize: "MEDIUM",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "GOLDEN",
    // Transport provider information
    driverName: "Hassan Ali",
    driverPhone: "+92-305-2345678",
    vehicleNumber: "LHR-5432",
  },
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3006",
    buyerId: "USER-1006",
    farmId: "FARM-106",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 1000 },
    pricePerUnit: 520,
    totalAmount: 520000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Johar Town, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 3).toISOString(),
    deliveryTimeSlot: {
      startTime: "09:00",
      endTime: "11:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, 0.5).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.2).toISOString(),
    updatedAt: addDays(base, -0.1).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1006",
      name: "Ayesha Malik",
      email: "ayesha.malik@example.com",
      phone: "+92-305-6789012",
    },
    farm: {
      id: "FARM-106",
      name: "City Poultry Farm",
      type: "CHICKEN",
      subType: "BROILER",
      ownerId: "USER-2006",
    },

    // Calculated fields for UI
    bidsCount: 4,
    potentialEarnings: "PKR 520,000",
    totalAmountFormatted: "PKR 520,000",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_COUNTERED",
    myBidAmount: 520000,
    myBidPricePerUnit: 520,
    hasCounterOffer: true,
    counterOfferAmount: 500000,
    counterOfferPricePerUnit: 500,
    bidExpiresAt: addDays(base, 0.3).toISOString(),
    isBidUrgent: true,

    // UI-specific fields (derived from related data)
    buyerName: "Ayesha Malik",
    buyerPhone: "+92-305-6789012",
    buyerLocation: "Johar Town, Lahore",
    productSubtype: "BROILER",
    quantityFormatted: "1,000 kg",
    deliveryDateFormatted: ymd(addDays(base, 3)),
    deliveryTimeSlotFormatted: { startTime: "09:00", endTime: "11:00" },
    weightRangeInKgPerUnit: "2-3",
  },
  {
    // Core Order fields (schema-compliant)
    id: "ORD-3007",
    buyerId: "USER-1007",
    farmId: "FARM-107",
    productType: "EGG",
    quantity: { unit: "dozen", value: 150 },
    pricePerUnit: 25,
    totalAmount: 37500,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Defence, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "08:00",
      endTime: "10:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 0.8).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.1).toISOString(),
    updatedAt: addDays(base, -0.05).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1007",
      name: "Zain Ali",
      email: "zain.ali@example.com",
      phone: "+92-306-7890123",
    },
    farm: {
      id: "FARM-107",
      name: "Fresh Eggs Farm",
      type: "EGG",
      subType: "BROWN_EGGS",
      ownerId: "USER-2007",
    },

    // Calculated fields for UI
    bidsCount: 2,
    potentialEarnings: "PKR 37,500",
    totalAmountFormatted: "PKR 37,500",

    // Bid-related fields for seller experience
    hasMyBid: true,
    myBidStatus: "BID_REJECTED",
    myBidAmount: 37500,
    myBidPricePerUnit: 25,
    hasCounterOffer: false,
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Zain Ali",
    buyerPhone: "+92-306-7890123",
    buyerLocation: "Defence, Lahore",
    productSubtype: "BROWN_EGGS",
    quantityFormatted: "1,800 eggs",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "08:00", endTime: "10:00" },
  },
  {
    // Pending order where seller withdrew bid
    id: "ORD-3008",
    buyerId: "USER-1008",
    farmId: "FARM-108",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 600 },
    pricePerUnit: 515,
    totalAmount: 309000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Township, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "08:00",
      endTime: "10:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, 0.6).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.2).toISOString(),
    updatedAt: addDays(base, -0.1).toISOString(),

    buyer: {
      id: "USER-1008",
      name: "Bilal Ahmed",
      email: "bilal.ahmed@example.com",
      phone: "+92-307-8888888",
    },
    farm: {
      id: "FARM-108",
      name: "Metro Poultry",
      type: "CHICKEN",
      subType: "BROILER",
      ownerId: "USER-2008",
    },

    bidsCount: 5,
    potentialEarnings: "PKR 309,000",
    totalAmountFormatted: "PKR 309,000",

    hasMyBid: true,
    myBidStatus: "BID_WITHDRAWN",
    myBidAmount: 309000,
    myBidPricePerUnit: 515,
    hasCounterOffer: false,
    isBidUrgent: false,

    buyerName: "Bilal Ahmed",
    buyerPhone: "+92-307-8888888",
    buyerLocation: "Township, Lahore",
    productSubtype: "BROILER",
    quantityFormatted: "600 kg",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "08:00", endTime: "10:00" },
    weightRangeInKgPerUnit: "3-4",
  },
  {
    // Pending order where seller's bid expired
    id: "ORD-3009",
    buyerId: "USER-1009",
    farmId: "FARM-109",
    productType: "EGG",
    quantity: { unit: "dozen", value: 200 },
    pricePerUnit: 23,
    totalAmount: 55200,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5497, lng: 74.3436 },
      googleMapsUrl: "https://maps.google.com/?q=31.5497,74.3436",
      fullAddress: "Gulshan-e-Ravi, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 1).toISOString(),
    deliveryTimeSlot: {
      startTime: "06:00",
      endTime: "08:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, -0.1).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -1).toISOString(),
    updatedAt: addDays(base, -0.5).toISOString(),

    buyer: {
      id: "USER-1009",
      name: "Nadia Farooq",
      email: "nadia.farooq@example.com",
      phone: "+92-308-7777777",
    },
    farm: {
      id: "FARM-109",
      name: "City Eggs",
      type: "EGG",
      subType: "WHITE_EGGS",
      ownerId: "USER-2009",
    },

    bidsCount: 1,
    potentialEarnings: "PKR 55,200",
    totalAmountFormatted: "PKR 55,200",

    hasMyBid: true,
    myBidStatus: "BID_EXPIRED",
    myBidAmount: 55200,
    myBidPricePerUnit: 23,
    hasCounterOffer: false,
    bidExpiresAt: addDays(base, -0.1).toISOString(),
    isBidUrgent: false,

    buyerName: "Nadia Farooq",
    buyerPhone: "+92-308-7777777",
    buyerLocation: "Gulshan-e-Ravi, Lahore",
    productSubtype: "WHITE_EGGS",
    quantityFormatted: "2,400 eggs",
    deliveryDateFormatted: ymd(addDays(base, 1)),
    deliveryTimeSlotFormatted: { startTime: "06:00", endTime: "08:00" },
    eggSize: "SMALL",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "DESI",
  },
  // Example of order that should be filtered out - bid rejected
  {
    id: "ORD-3010",
    buyerId: "USER-1010",
    farmId: "FARM-110",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 800 },
    pricePerUnit: 550,
    totalAmount: 440000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Model Town, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "10:00",
      endTime: "12:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 1).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -1).toISOString(),
    updatedAt: addDays(base, -0.5).toISOString(),

    buyer: {
      id: "USER-1010",
      name: "Test Buyer",
      email: "test@example.com",
      phone: "+92-300-0000000",
    },
    farm: {
      id: "FARM-110",
      name: "Test Farm",
      type: "CHICKEN",
      subType: "DESI",
      ownerId: "USER-2010",
    },

    bidsCount: 3,
    potentialEarnings: "PKR 440,000",
    totalAmountFormatted: "PKR 440,000",

    hasMyBid: true,
    myBidStatus: "BID_REJECTED", // This should be filtered out
    myBidAmount: 440000,
    myBidPricePerUnit: 550,
    hasCounterOffer: false,
    isBidUrgent: false,

    buyerName: "Test Buyer",
    buyerPhone: "+92-300-0000000",
    buyerLocation: "Model Town, Lahore",
    productSubtype: "DESI",
    quantityFormatted: "800 kg",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "10:00", endTime: "12:00" },
    weightRangeInKgPerUnit: "1-2",
  },
  // Example of order that should be filtered out - bid expired
  {
    id: "ORD-3011",
    buyerId: "USER-1011",
    farmId: "FARM-111",
    productType: "EGG",
    quantity: { unit: "dozen", value: 100 },
    pricePerUnit: 22,
    totalAmount: 22000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5497, lng: 74.3436 },
      googleMapsUrl: "https://maps.google.com/?q=31.5497,74.3436",
      fullAddress: "Gulberg, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 1).toISOString(),
    deliveryTimeSlot: {
      startTime: "08:00",
      endTime: "10:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, -1).toISOString(), // Order expired
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -3).toISOString(),
    updatedAt: addDays(base, -2).toISOString(),

    buyer: {
      id: "USER-1011",
      name: "Expired Order Buyer",
      email: "expired@example.com",
      phone: "+92-300-1111111",
    },
    farm: {
      id: "FARM-111",
      name: "Expired Farm",
      type: "EGG",
      subType: "BROWN_EGGS",
      ownerId: "USER-2011",
    },

    bidsCount: 2,
    potentialEarnings: "PKR 22,000",
    totalAmountFormatted: "PKR 22,000",

    hasMyBid: true,
    myBidStatus: "BID_EXPIRED", // This should be filtered out
    myBidAmount: 22000,
    myBidPricePerUnit: 22,
    hasCounterOffer: false,
    bidExpiresAt: addDays(base, -2).toISOString(), // Bid expired
    isBidUrgent: false,

    buyerName: "Expired Order Buyer",
    buyerPhone: "+92-300-1111111",
    buyerLocation: "Gulberg, Lahore",
    productSubtype: "BROWN_EGGS",
    quantityFormatted: "1,200 eggs",
    deliveryDateFormatted: ymd(addDays(base, 1)),
    deliveryTimeSlotFormatted: { startTime: "08:00", endTime: "10:00" },
    eggSize: "EXTRA_LARGE",
  },
  // Example of order that should be filtered out - withdrawn bid
  {
    id: "ORD-3012",
    buyerId: "USER-1012",
    farmId: "FARM-112",
    productType: "MILK",
    quantity: { unit: "liters", value: 200 },
    pricePerUnit: 190,
    totalAmount: 38000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 33.6844, lng: 73.0479 },
      googleMapsUrl: "https://maps.google.com/?q=33.6844,73.0479",
      fullAddress: "F-10, Islamabad, Pakistan",
    },
    deliveryDate: addDays(base, 1).toISOString(),
    deliveryTimeSlot: {
      startTime: "06:00",
      endTime: "08:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 1).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -2).toISOString(),
    updatedAt: addDays(base, -1).toISOString(),

    buyer: {
      id: "USER-1012",
      name: "Withdrawn Bid Buyer",
      email: "withdrawn@example.com",
      phone: "+92-300-2222222",
    },
    farm: {
      id: "FARM-112",
      name: "Withdrawn Farm",
      type: "MILK",
      subType: "COW_MILK",
      ownerId: "USER-2012",
    },

    bidsCount: 4,
    potentialEarnings: "PKR 38,000",
    totalAmountFormatted: "PKR 38,000",

    hasMyBid: true,
    myBidStatus: "BID_WITHDRAWN", // This should be filtered out
    myBidAmount: 38000,
    myBidPricePerUnit: 190,
    hasCounterOffer: false,
    isBidUrgent: false,

    buyerName: "Withdrawn Bid Buyer",
    buyerPhone: "+92-300-2222222",
    buyerLocation: "F-10, Islamabad",
    productSubtype: "COW_MILK",
    quantityFormatted: "200 liters",
    deliveryDateFormatted: ymd(addDays(base, 1)),
    deliveryTimeSlotFormatted: { startTime: "06:00", endTime: "08:00" },
  },
  // Additional test cases for comprehensive bid status testing
  {
    // Order with bid that will expire soon (urgent)
    id: "ORD-3013",
    buyerId: "USER-1013",
    farmId: "FARM-113",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 500 },
    pricePerUnit: 530,
    totalAmount: 265000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5204, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.5204,74.3587",
      fullAddress: "Cantt, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "09:00",
      endTime: "11:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 1).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.5).toISOString(),
    updatedAt: addDays(base, -0.3).toISOString(),

    buyer: {
      id: "USER-1013",
      name: "Urgent Bid Buyer",
      email: "urgent@example.com",
      phone: "+92-300-3333333",
    },
    farm: {
      id: "FARM-113",
      name: "Urgent Farm",
      type: "CHICKEN",
      subType: "BROILER",
      ownerId: "USER-2013",
    },

    bidsCount: 3,
    potentialEarnings: "PKR 265,000",
    totalAmountFormatted: "PKR 265,000",

    hasMyBid: true,
    myBidStatus: "BID_PENDING",
    myBidAmount: 265000,
    myBidPricePerUnit: 530,
    hasCounterOffer: false,
    bidExpiresAt: addDays(base, 0.08).toISOString(), // Expires in ~2 hours (urgent)
    isBidUrgent: true,

    buyerName: "Urgent Bid Buyer",
    buyerPhone: "+92-300-3333333",
    buyerLocation: "Cantt, Lahore",
    productSubtype: "BROILER",
    quantityFormatted: "500 kg",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "09:00", endTime: "11:00" },
    weightRangeInKgPerUnit: "2-3",
  },
  {
    // Order with no bid but has competing bids
    id: "ORD-3014",
    buyerId: "USER-1014",
    farmId: "FARM-114",
    productType: "EGG",
    quantity: { unit: "dozen", value: 250 },
    pricePerUnit: 26,
    totalAmount: 78000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.5497, lng: 74.3436 },
      googleMapsUrl: "https://maps.google.com/?q=31.5497,74.3436",
      fullAddress: "Wapda Town, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 3).toISOString(),
    deliveryTimeSlot: {
      startTime: "07:00",
      endTime: "09:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, 1.5).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.2).toISOString(),
    updatedAt: addDays(base, -0.1).toISOString(),

    buyer: {
      id: "USER-1014",
      name: "Competing Bids Buyer",
      email: "competing@example.com",
      phone: "+92-300-4444444",
    },
    farm: {
      id: "FARM-114",
      name: "Competing Farm",
      type: "EGG",
      subType: "WHITE_EGGS",
      ownerId: "USER-2014",
    },

    bidsCount: 7, // High number of competing bids
    potentialEarnings: "PKR 78,000",
    totalAmountFormatted: "PKR 78,000",

    hasMyBid: false,
    myBidStatus: "NO_BID",
    hasCounterOffer: false,
    isBidUrgent: false,

    buyerName: "Competing Bids Buyer",
    buyerPhone: "+92-300-4444444",
    buyerLocation: "Wapda Town, Lahore",
    productSubtype: "WHITE_EGGS",
    quantityFormatted: "3,000 eggs",
    deliveryDateFormatted: ymd(addDays(base, 3)),
    deliveryTimeSlotFormatted: { startTime: "07:00", endTime: "09:00" },
    eggSize: "LARGE",
  },
  {
    // Order with no bids at all (available to bid)
    id: "ORD-3015",
    buyerId: "USER-1015",
    farmId: "FARM-115",
    productType: "MILK",
    quantity: { unit: "liters", value: 100 },
    pricePerUnit: 200,
    totalAmount: 20000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 33.6844, lng: 73.0479 },
      googleMapsUrl: "https://maps.google.com/?q=33.6844,73.0479",
      fullAddress: "G-9, Islamabad, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "06:00",
      endTime: "08:00",
      timezone: "PKT",
    },
    hasOwnVehicle: true,
    expiresAt: addDays(base, 1.2).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.1).toISOString(),
    updatedAt: addDays(base, -0.05).toISOString(),

    buyer: {
      id: "USER-1015",
      name: "Available Bid Buyer",
      email: "available@example.com",
      phone: "+92-300-5555555",
    },
    farm: {
      id: "FARM-115",
      name: "Available Farm",
      type: "MILK",
      subType: "COW_MILK",
      ownerId: "USER-2015",
    },

    bidsCount: 0, // No bids yet
    potentialEarnings: "PKR 20,000",
    totalAmountFormatted: "PKR 20,000",

    hasMyBid: false,
    myBidStatus: "NO_BID",
    hasCounterOffer: false,
    isBidUrgent: false,

    buyerName: "Available Bid Buyer",
    buyerPhone: "+92-300-5555555",
    buyerLocation: "G-9, Islamabad",
    productSubtype: "COW_MILK",
    quantityFormatted: "100 liters",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "06:00", endTime: "08:00" },
  },
  {
    // Order with BID_SENT status for UI testing
    id: "ORD-3016",
    buyerId: "USER-1016",
    farmId: "FARM-116",
    productType: "CHICKEN",
    quantity: { unit: "kg", value: 800 },
    pricePerUnit: 520,
    totalAmount: 416000,
    status: "ORDER_PENDING",
    deliveryLocation: {
      coordinates: { lat: 31.4504, lng: 74.3587 },
      googleMapsUrl: "https://maps.google.com/?q=31.4504,74.3587",
      fullAddress: "Johar Town, Lahore, Pakistan",
    },
    deliveryDate: addDays(base, 2).toISOString(),
    deliveryTimeSlot: {
      startTime: "09:00",
      endTime: "11:00",
      timezone: "PKT",
    },
    hasOwnVehicle: false,
    expiresAt: addDays(base, 1.5).toISOString(),
    isRecurringOrder: false,
    autoConfirm: false,
    createdAt: addDays(base, -0.5).toISOString(),
    updatedAt: addDays(base, -0.2).toISOString(),

    // Related data (populated via joins)
    buyer: {
      id: "USER-1016",
      name: "Bid Sent Test Buyer",
      email: "bidsent@example.com",
      phone: "+92-300-6666666",
    },
    farm: {
      id: "FARM-116",
      name: "Bid Sent Test Farm",
      type: "CHICKEN",
      subType: "BROILER",
      ownerId: "USER-2016",
    },

    // Calculated fields for UI
    bidsCount: 2, // Some competition
    potentialEarnings: "PKR 416,000",
    totalAmountFormatted: "PKR 416,000",

    // Bid-related fields for seller experience - BID_SENT status
    hasMyBid: true,
    myBidStatus: "BID_SENT",
    myBidAmount: 416000,
    myBidPricePerUnit: 520,
    myBidDeliveryDate: addDays(base, 2).toISOString(),
    myBidDeliveryTimeSlot: {
      startTime: "09:00",
      endTime: "11:00",
      timezone: "PKT",
    },
    myBidTransportOffer: true,
    myBidFuelContribution: 15.0,
    myBidNotes: "Fresh broiler chickens from certified farm",
    myBidExpiresAt: addDays(base, 0.8).toISOString(), // Bid expires in 19.2 hours
    hasCounterOffer: false,
    isBidUrgent: false,

    // UI-specific fields (derived from related data)
    buyerName: "Bid Sent Test Buyer",
    buyerPhone: "+92-300-6666666",
    buyerLocation: "Johar Town, Lahore",
    productSubtype: "BROILER",
    quantityFormatted: "800 kg",
    deliveryDateFormatted: ymd(addDays(base, 2)),
    deliveryTimeSlotFormatted: { startTime: "09:00", endTime: "11:00" },
    weightRangeInKgPerUnit: "2-3",
  },
]

// ============================================
// SELLER ORDER UTILITIES
// ============================================

export function getSellerOrderById(orderId: string) {
  return mockSellerOrders.find((order) => order.id === orderId)
}

export function getBidsForSellerOrder(orderId: string) {
  // Mock bids data - in real implementation, this would come from database
  return [
    {
      id: "bid-1",
      orderId,
      sellerId: "seller-1",
      amount: 15000,
      status: "PENDING" as const,
      createdAt: "2024-01-15T10:00:00Z",
      expiresAt: "2024-01-16T10:00:00Z",
    },
    {
      id: "bid-2",
      orderId,
      sellerId: "seller-2",
      amount: 14500,
      status: "PENDING" as const,
      createdAt: "2024-01-15T11:00:00Z",
      expiresAt: "2024-01-16T11:00:00Z",
    },
  ]
}

export function getActivitiesForSellerOrder(orderId: string) {
  // Mock activities data - in real implementation, this would come from database
  return [
    {
      id: "activity-1",
      orderId,
      type: "ORDER_PLACED" as const,
      description: "Order was placed by buyer",
      timestamp: "2024-01-15T09:00:00Z",
    },
    {
      id: "activity-2",
      orderId,
      type: "BID_PLACED" as const,
      description: "Seller placed a bid",
      timestamp: "2024-01-15T10:00:00Z",
    },
  ]
}

// ============================================
// SELLER LEVEL REQUIREMENTS
// ============================================
// Note: Level requirements are now loaded from environment variables
// See: @/lib/env/levelCriteria.ts
