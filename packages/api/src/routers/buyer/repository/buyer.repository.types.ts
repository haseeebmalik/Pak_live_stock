import type {
  ActivityType,
  EggCategory,
  EggSize,
  FarmType,
  OrderStatus,
} from "@package/db"

export type BuyerAnalyticsData = {
  userId: string
  createdAt: Date
  totalOrdersCompleted: number
  // completedContracts: number // Contract-related logic commented out
  completedContracts: number // Kept for type compatibility, but set to 0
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
      date: Date | null
      amount: number
    } | null
    totalEarned: number
    availableToWithdraw: number
  }
}

export type RecentOrderData = {
  // Basic order information (only fields used by OrderListItem component)
  id: string
  productType: FarmType
  quantity: string
  totalAmount: string
  /** Service fee charged to buyer (from order; null if not set e.g. pending). Used for list display total = totalAmount + fee */
  buyerServiceFee?: number | null
  /** True if free order (no buyer fee). Used with buyerServiceFee to compute display total. */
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
  autoConfirmAt?: string
  // Offer information
  activeOffersCount: number
  // Delivery location (only province/district/tehsil are used)
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  // Optional fields for type compatibility (not used in component)
  buyerId?: string
  farmId?: string | null
  productSubType?: string | null
  pricePerUnit?: number
  createdAt?: Date
  updatedAt?: Date
  autoConfirm?: boolean
  adminNotes?: string
  weightRangeInKgPerUnit?: string
  eggSize?: EggSize
  eggCategory?: EggCategory
  eggSubtype?: string
  deliveryLocation?: string
  specialRequirements?: string
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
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
    joinedDate?: Date
  }
  deliveredAt?: string
  hasReview?: boolean
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus
  contractId?: string
  contractOrderSeq?: number
}

export type OrderDetailData = {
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
  createdAt: Date
  updatedAt: Date
  deliveryDate: Date
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  }
  hasOwnVehicle: boolean
  expiresAt?: Date
  isRecurringOrder: boolean
  autoConfirm: boolean
  autoConfirmAt?: Date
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
  codeGeneratedAt?: Date
  codeExpiresAt?: Date
  isCodeVerified?: boolean
  codeVerifiedAt?: Date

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
    joinedDate?: Date
  }

  // Order lifecycle
  deliveredAt?: Date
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
    placedAt: Date
    confirmedAt?: Date
    dispatchedAt?: Date
    buyerOnWayAt?: Date
    arrivedAt?: Date
    buyerArrivedAt?: Date
    deliveredAt?: Date
    cancelledAt?: Date
    scheduledFor?: Date
    scheduledWindow?: string
    pendingAt?: Date
  }
}

export type GetAllOrdersData = {
  orders: RecentOrderData[]
  totalCount: number
}

export type ActivityData = {
  id: string
  orderId: string
  activityType: ActivityType
  description: string
  metadata: Record<string, unknown> | null
  createdAt: Date
  performedById: string
  orderProductType: string | null
}

export type GetActivitiesData = {
  activities: ActivityData[]
  totalCount: number
}

export type ReferralTransactionData = {
  earnings: Array<{
    id: string
    amount: number
    earnedAt: Date
    referralType: string
    orderId: string
  }>
  withdrawals: Array<{
    id: string
    amount: number
    requestedAt: Date
    status: string
    paymentMethod: string
    completedAt?: Date | null
  }>
}
