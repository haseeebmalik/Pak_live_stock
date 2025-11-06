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
