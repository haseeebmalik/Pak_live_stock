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
  // Poultry farm management (only meaningful for CHICKEN farms)
  readyFlocks?: Array<{
    id: string
    name: string
    readyForSaleAt?: string | null
    latestAvgWeightKg?: number | null
    latestWeightMeasuredAt?: string | null
  }>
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

export type SellerOfferData = {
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
  offerResponseId?: string // ID of the OfferResponse for accepting/rejecting counter offers
}

export type PlaceOfferData = {
  orderId: string
  farmId: string
  sellerId: string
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
  expiresAt: Date
  createdAt: Date
}

export type WithdrawOfferData = {
  sellerId: string
  offerId: string
}

export type WithdrawOfferResponse = {
  id: string
  status: $Enums.OfferStatus
  updatedAt: Date
}

export type SellerRecentOrderData = {
  // Core order information (only what's used in UI)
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

  // Offer information (seller's own offer only)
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

  // Transport: true = buyer provides transport (same as order detail)
  hasOwnVehicle?: boolean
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
  buyerServiceFee?: number
  noBuyerFee?: boolean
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
  offerExpiresAt?: Date
  hasMyOffer: boolean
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
