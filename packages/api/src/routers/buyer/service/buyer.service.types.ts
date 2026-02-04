import type {
  ActivityType,
  EggCategory,
  EggSize,
  FarmType,
  OfferStatus,
  OrderStatus,
} from "@package/db"

export type GetBuyerAnalyticsArgs = {
  userId: string
}

export type BuyerAnalytics = {
  userId: string
  createdAt: string
  totalOrdersCompleted: number
  completedContracts: number
  buyerName?: string | null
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
}

export type GetRecentOrdersArgs = {
  userId: string
}

export type RecentOrder = {
  // Core order information
  id: string
  productType: FarmType
  quantity: string
  totalAmount: string
  /** Service fee from order (null if not set). Used for list total = totalAmount + fee. */
  buyerServiceFee?: number | null
  /** True if free order (no buyer fee). */
  noBuyerFee?: boolean | null
  status: OrderStatus
  deliveryDate: string
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  }
  hasOwnVehicle: boolean
  expiresAt?: string
  isRecurringOrder: boolean
  // Transport info (only if available)
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  // Optional fields for status calculation
  autoConfirmAtIso?: string
  // Offer information for UI calculations
  activeOffersCount: number
  // Delivery address information (only province/district/tehsil are used in OrderListItem)
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
}

export type GetOrderDetailArgs = {
  userId: string
  orderId: string
}

export type OrderDetail = {
  // Basic order information
  id: string
  buyerId: string
  farmId: string
  productType: FarmType
  productSubType: string
  quantity: string
  totalAmount: string
  pricePerUnit?: number
  buyerServiceFee?: number
  status: OrderStatus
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
  eggSize?: EggSize
  eggCategory?: EggCategory

  // Delivery information - string as per DB schema
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  specialRequirements?: string

  // Transport information
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  driverCode?: string
  codeGeneratedAt?: string
  codeExpiresAt?: string
  isCodeVerified?: boolean
  codeVerifiedAt?: string

  // Seller information (when order is confirmed and beyond)
  sellerInfo?: {
    id: string
    name: string
    farmName: string
    farmLocation: string
    phone: string
    sellerProvince?: string
    sellerDistrict?: string
    sellerTehsil?: string
    sellerLocation?: string
    sellerRating?: number | null
    sellerReviewCount?: number
    joinedDate?: string
  }

  // Order lifecycle
  deliveredAt?: string
  hasReview?: boolean

  // Cancellation information
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus

  // Offer information
  activeOffersCount: number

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

export type GetAllOrdersArgs = {
  userId: string
  page?: number
  limit?: number
  status?: string
  orderId?: string
  productType?: string
  dateFilter?: string
  startDate?: string
  endDate?: string
}

export type GetAllOrdersResponse = {
  orders: RecentOrder[]
  totalCount: number
  currentPage?: number
  totalPages?: number
  hasNextPage?: boolean
  hasPreviousPage?: boolean
}

export type GetActivitiesArgs = {
  userId: string
  page?: number
  limit?: number
}

export type Activity = {
  id: string
  orderId: string
  activityType: ActivityType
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

// Negotiation aggregated payload
export type GetNegotiationDataArgs = {
  userId: string
  orderId: string
}

export type NegotiationOffer = {
  id: string
  farmName: string
  farmLocation?: string | null
  farmProvince?: string | null
  farmDistrict?: string | null
  farmTehsil?: string | null
  sellerName: string
  sellerRating: number | null
  sellerReviewCount: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: OfferStatus
  createdAt: string
  expiresAt: string
}

export type NegotiationOrder = {
  id: string
  productType: FarmType
  productSubType: string | null
  quantity: string
  deliveryDate: string
  deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle: boolean
  status: OrderStatus
  // Optional product-specific fields for UI detail
  weightRangeInKgPerUnit?: string
  eggSize?: EggSize
  eggCategory?: EggCategory
}

export type NegotiationData = {
  order: NegotiationOrder | null
  offers: NegotiationOffer[]
}

export type SendCounterOfferArgs = {
  userId: string
  offerId: string
  counterPricePerUnit: number
  counterTransportOffer?: boolean
}

export type SendCounterOfferResponse = {
  offerResponseId: string
}

export type AcceptRejectOfferArgs = {
  userId: string
  offerId: string
}

export type AcceptRejectOfferResponse = { success: true }

export type CreateReviewArgs = {
  userId: string
  orderId: string
  rating: number
  comment?: string
}

export type CreateReviewResponse = {
  id: string
  orderId: string
  sellerId: string
  rating: number
  comment: string | null
  createdAt: string
}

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
