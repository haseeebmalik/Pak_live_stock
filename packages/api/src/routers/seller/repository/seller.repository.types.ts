import type { $Enums } from "@package/db"

export type SellerFarmInfo = {
  id: string
  name: string
  province: string
  district: string
  tehsil: string
  capacityMode: "ONE_TIME" | "PER_DAY"
  capacityUnit: "KG" | "DOZEN" | "LITER"
  availableSellingCapacity: number // For chicken farms (ONE_TIME mode)
  availableDailyCapacity: number // For milk/egg farms (PER_DAY mode)
  totalDailyCapacity: number | null // For milk/egg farms (PER_DAY mode)
}

export type SellerOrderDetailForNegotiationData = {
  // Basic order information
  id: string
  buyerId: string
  farmId: string
  productType: $Enums.FarmType
  productSubType: string
  quantity: number
  quantityUnit: string
  status: $Enums.OrderStatus
  deliveryDate: Date
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  }
  hasOwnVehicle: boolean
  expiresAt?: Date
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory

  // Buyer information (phone excluded for privacy during negotiation)
  buyerName: string

  // Seller's farms that match the order product type
  sellerFarms: SellerFarmInfo[]
}

export type SellerBidData = {
  id: string
  orderId: string
  farmId: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber: number
  createdAt: string
  expiresAt: string

  // Counter offer data from buyer
  hasCounterOffer: boolean
  counterPricePerUnit?: number
  counterTotalAmount?: number
  counterTransportOffer?: boolean
  counterOfferCreatedAt?: string
  counterOfferExpiresAt?: string
  counterOfferAccepted?: boolean
  bidResponseId?: string // ID of the BidResponse for accepting/rejecting counter offers
}

export type PlaceBidData = {
  orderId: string
  farmId: string
  sellerId: string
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
  expiresAt: Date
  createdAt: Date
}

export type WithdrawBidData = {
  sellerId: string
  bidId: string
}

export type WithdrawBidResponse = {
  id: string
  status: $Enums.BidStatus
  updatedAt: Date
}

export type SellerRecentOrderData = {
  // Core order information (only what's used in UI)
  id: string
  productType: $Enums.FarmType
  quantity: string
  totalAmount: string
  status: $Enums.OrderStatus
  deliveryDate: string
  deliveryTimeSlot: {
    startTime: string
    endTime: string
    timezone: string
  }
  expiresAt?: string

  // Buyer information (only what's displayed)
  buyerName: string
  buyerLocation: string

  // Delivery location details
  deliveryTehsil: string
  deliveryDistrict: string
  deliveryProvince: string

  // Bid information (seller's own bid only)
  myBidStatus:
    | "NO_BID"
    | "BID_SENT"
    | "BID_PENDING"
    | "BID_ACCEPTED"
    | "BID_REJECTED"
    | "BID_COUNTERED"
    | "BID_EXPIRED"
    | "BID_WITHDRAWN"
  bidExpiresAt?: string
}

export type SellerOrderDetailData = {
  // Basic order information
  id: string
  buyerId: string
  farmId: string | null
  productType: $Enums.FarmType
  productSubType: string | null
  quantity: string
  totalAmount: string
  pricePerUnit?: number
  status: $Enums.OrderStatus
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
  codeGeneratedAt?: Date
  codeExpiresAt?: Date
  isCodeVerified?: boolean
  isSellerSelfDispatching?: boolean

  // Buyer information (always included, but phone only when confirmed or later)
  buyerInfo: {
    id: string
    name: string
    phone?: string // Only included when order is confirmed or later
  }

  // Order lifecycle
  deliveredAt?: Date
  hasReview?: boolean

  // Cancellation information
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: $Enums.OrderStatus

  // Bid information
  activeBidsCount: number
  myBidStatus:
    | "NO_BID"
    | "BID_SENT"
    | "BID_PENDING"
    | "BID_ACCEPTED"
    | "BID_REJECTED"
    | "BID_COUNTERED"
    | "BID_EXPIRED"
    | "BID_WITHDRAWN"
  bidExpiresAt?: Date
  hasMyBid: boolean
  hasCounterOffer: boolean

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

export type SellerReferralData = {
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
