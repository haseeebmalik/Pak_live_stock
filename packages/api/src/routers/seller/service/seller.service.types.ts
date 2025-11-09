import type { SellerFarmInfo } from "../repository/seller.repository.types"
import type { $Enums } from "@package/db"

export type GetOrderDetailForNegotiationArgs = {
  orderId: string
  sellerId: string
}

/**
 * Response type matching SellerNegotiationContext
 * Contains only the fields required by the frontend
 */
export type GetOrderDetailForNegotiationResponse = {
  orderId: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
  buyerName: string
  deliveryDate: string // ISO string
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  }
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory
  hasOwnVehicle: boolean
  orderStatus: $Enums.OrderStatus
  orderExpiresAt?: string // ISO string
  sellerFarms: SellerFarmInfo[]
  myBid?: GetMyBidForOrderResponse | null
}

export type GetMyBidForOrderArgs = {
  sellerId: string
  orderId: string
}

/**
 * Response type matching SellerBidData
 * Contains only the fields required by the frontend
 */
export type GetMyBidForOrderResponse = {
  id: string
  orderId: string
  farmId: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber: number
  createdAt: string // ISO string
  expiresAt: string // ISO string
  hasCounterOffer: boolean
  counterPricePerUnit?: number
  counterTotalAmount?: number
  counterTransportOffer?: boolean
  counterOfferCreatedAt?: string // ISO string
  counterOfferExpiresAt?: string // ISO string
  counterOfferAccepted?: boolean
}

export type PlaceBidArgs = {
  sellerId: string
  orderId: string
  farmId: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
}

export type PlaceBidResponse = {
  id: string
  orderId: string
  farmId: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber: number
  expiresAt: string // ISO string
  createdAt: string // ISO string
}

export type WithdrawBidArgs = {
  sellerId: string
  bidId: string
}

export type WithdrawBidResponse = {
  id: string
  status: $Enums.BidStatus
  updatedAt: string
}

// ============ Seller Dashboard Analytics ============
export type GetSellerDashboardAnalyticsArgs = {
  userId: string
}

export type SellerDashboardAnalytics = {
  userId: string
  sellerLevel?: $Enums.SellerLevel | null
  sellerSinceIso: string
  nextEvaluationDateIso: string
  totalOrdersCompleted: number
  totalEarningsLifetime: number
  userName?: string | null
  // New metrics from last level analysis
  totalActiveDays: number
  ordersCompletedSinceLastAnalysis: number
  averageRatingSinceLastAnalysis: number
  reportsCountSinceLastAnalysis: number
}

// ============ Seller Orders ============
export type GetOrdersArgs = {
  userId: string
  page?: number
  limit?: number
  orderId?: string
  productType?: string
  dateFilter?: string
  startDate?: string
  endDate?: string
  status?: string
}

export type SellerRecentOrder = {
  // Core order information
  id: string
  productType: $Enums.FarmType
  quantity: string
  totalAmount: string
  status: $Enums.OrderStatus
  deliveryDate: string
  deliveryTimeSlot?: {
    startTime: string
    endTime: string
    timezone: string
  }
  expiresAt?: string

  // Buyer information (only what's displayed in list item)
  buyerName: string
  buyerLocation: string

  // Delivery location details
  deliveryTehsil: string
  deliveryDistrict: string
  deliveryProvince: string

  // Bid information for UI calculations (seller's own bid only)
  myBidStatus?:
    | "NO_BID"
    | "BID_SENT"
    | "BID_PENDING"
    | "BID_ACCEPTED"
    | "BID_REJECTED"
    | "BID_COUNTERED"
    | "BID_EXPIRED"
    | "BID_WITHDRAWN"
  bidExpiresAt?: string
  // Note: bidsCount and hasOwnVehicle are optional in component but not needed from API
  // Component has defaults: bidsCount = 0, hasOwnVehicle is unused
}

// ============ Seller Activities ============
export type GetActivitiesArgs = {
  userId: string
  page?: number
  limit?: number
}

export type Activity = {
  id: string
  orderId: string
  activityType: $Enums.ActivityType
  description: string
  metadata: Record<string, unknown> | null
  createdAt: string
  performedById: string
  orderProductType: string | null
}

export type GetActivitiesResponse = {
  activities: Activity[]
  totalCount: number
  currentPage: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}
