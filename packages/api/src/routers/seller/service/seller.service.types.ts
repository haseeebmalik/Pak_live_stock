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
  myOffer?: GetMyOfferForOrderResponse | null
  farmId?: string // The farmId of the accepted offer (if order is confirmed)
}

export type GetMyOfferForOrderArgs = {
  sellerId: string
  orderId: string
}

/**
 * Response type matching SellerOfferData
 * Contains only the fields required by the frontend
 */
export type GetMyOfferForOrderResponse = {
  id: string
  orderId: string
  farmId: string
  flockId?: string | null
  flockName?: string | null
  weightPerBirdKg?: number | null
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  offerAttemptNumber: number
  createdAt: string // ISO string
  expiresAt: string // ISO string
  hasCounterOffer: boolean
  counterPricePerUnit?: number
  counterTotalAmount?: number
  counterTransportOffer?: boolean
  counterOfferCreatedAt?: string // ISO string
  counterOfferExpiresAt?: string // ISO string
  counterOfferAccepted?: boolean
  offerResponseId?: string // ID of the OfferResponse for accepting/rejecting counter offers
}

export type PlaceOfferArgs = {
  sellerId: string
  orderId: string
  farmId: string
  flockId?: string
  weightPerBirdKg?: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
}

export type PlaceOfferResponse = {
  id: string
  orderId: string
  farmId: string
  flockId?: string | null
  weightPerBirdKg?: number | null
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  offerAttemptNumber: number
  expiresAt: string // ISO string
  createdAt: string // ISO string
}

export type WithdrawOfferArgs = {
  sellerId: string
  offerId: string
}

export type WithdrawOfferResponse = {
  id: string
  status: $Enums.OfferStatus
  updatedAt: string
}

export type AcceptCounterOfferArgs = {
  sellerId: string
  offerResponseId: string
}

export type AcceptCounterOfferResponse = {
  success: true
}

export type RejectCounterOfferArgs = {
  sellerId: string
  offerResponseId: string
}

export type RejectCounterOfferResponse = {
  success: true
}

// ============ Seller Dashboard Analytics ============
export type GetSellerDashboardAnalyticsArgs = {
  userId: string
}

export type SellerDashboardAnalytics = {
  userId: string
  sellerSinceIso: string
  totalOrdersCompleted: number
  totalEarningsLifetime: number
  userName?: string | null
  sellerRating: number | null
  sellerReviewCount: number
  // Referral data
  referralData?: {
    refKey: string | null
    totalReferrals: {
      sellers: number
      buyers: number
      total: number
    }
    lastWithdrawal: {
      date: string | null
      amount: number
    } | null
    totalEarned: number
    availableToWithdraw: number
  }
  // Commission/Service fee data
  commissionData?: {
    totalPending: number
    activeCycle: {
      id: string
      payableAmount: number
      dueDate: string
      daysRemaining: number
      daysOverdue: number
      lateFee: number
      totalAmount: number
      status: "ACTIVE" | "OVERDUE" | "PROCESSING"
      ordersCount: number
      orderIds: string[]
    } | null
    nextCycleAmount: number
    totalPaid: number
  }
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
  /** Service fee charged to buyer (from order; null if not set). Used for list display total = totalAmount + fee */
  buyerServiceFee?: number | null
  /** True if free order (no buyer fee). Used with buyerServiceFee to compute display total. */
  noBuyerFee?: boolean | null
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

  // Offer information for UI calculations (seller's own offer only)
  myOfferStatus?:
    | "NO_OFFER"
    | "OFFER_SENT"
    | "OFFER_PENDING"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "OFFER_COUNTERED"
    | "OFFER_EXPIRED"
    | "OFFER_WITHDRAWN"
  offerExpiresAt?: string

  // Transport: true = buyer provides transport (same as order detail)
  hasOwnVehicle?: boolean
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

// ============ Seller Order Detail ============
export type GetOrderDetailArgs = {
  userId: string
  orderId: string
}

export type SellerOrderDetail = {
  // Basic order information
  id: string
  buyerId: string
  farmId: string | null
  productType: $Enums.FarmType
  productSubType: string | null
  quantity: string
  totalAmount: string
  pricePerUnit?: number
  buyerServiceFee?: number
  status: $Enums.OrderStatus
  createdAt: string
  updatedAt: string
  deliveryDate: string
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  }
  hasOwnVehicle: boolean
  expiresAt?: string
  isRecurringOrder: boolean
  autoConfirm: boolean
  autoConfirmAt?: string
  adminNotes?: string

  // Product-specific details
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory

  // Delivery information
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  specialRequirements?: string

  // Transport information (only when dispatched/arrived/delivered)
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  // Transport code fields (only when order is confirmed and seller is offering transport)
  driverCode?: string
  codeGeneratedAt?: string
  codeExpiresAt?: string
  isCodeVerified?: boolean
  isSellerSelfDispatching?: boolean

  // Buyer information (always included, but phone only when confirmed or later)
  buyerInfo: {
    id: string
    name: string
    phone?: string // Only included when order is confirmed or later
  }

  // Order lifecycle
  deliveredAt?: string
  hasReview?: boolean

  // Cancellation information
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: $Enums.OrderStatus

  // Offer information
  activeOffersCount: number
  myOfferStatus:
    | "NO_OFFER"
    | "OFFER_SENT"
    | "OFFER_PENDING"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "OFFER_COUNTERED"
    | "OFFER_EXPIRED"
    | "OFFER_WITHDRAWN"
  offerExpiresAt?: string
  hasMyOffer: boolean
  hasCounterOffer: boolean

  // Contract information
  contractId?: string
  contractOrderSeq?: number

  // Timeline data
  timeline: {
    placedAt: string
    confirmedAt?: string
    dispatchedAt?: string
    buyerOnWayAt?: string
    arrivedAt?: string
    buyerArrivedAt?: string
    deliveredAt?: string
    cancelledAt?: string
    scheduledFor?: string
    scheduledWindow?: string
    pendingAt?: string
  }
}

// ============ Mark Order Delivered ============
export type MarkOrderDeliveredArgs = {
  orderId: string
  userId: string
}

export type MarkOrderDeliveredResponse = SellerOrderDetail

// ============ Referral Transactions ============
export type GetReferralTransactionsArgs = {
  userId: string
  limit?: number
  startDate?: string
  endDate?: string
  cursor?: string // ISO date string of the last transaction from previous page
}

export type ReferralTransaction = {
  id: string
  type: "PAYMENT"
  amount: number
  date: string
}

export type GetReferralTransactionsResponse = {
  transactions: ReferralTransaction[]
  hasMore: boolean
  nextCursor?: string // ISO date string of the last transaction in this page (for next page)
}

// ============ Service Fee Transactions ============
export type GetServiceFeeTransactionsArgs = {
  userId: string
  limit?: number
  startDate?: string
  endDate?: string
  cursor?: string // ISO date string of the last transaction from previous page
}

export type ServiceFeeTransaction = {
  id: string
  type: "PAYMENT"
  amount: number
  date: string
  status: string
  cycleId?: string | null
  orderIds?: string[]
}

export type GetServiceFeeTransactionsResponse = {
  transactions: ServiceFeeTransaction[]
  hasMore: boolean
  nextCursor?: string // ISO date string of the last transaction in this page (for next page)
}
