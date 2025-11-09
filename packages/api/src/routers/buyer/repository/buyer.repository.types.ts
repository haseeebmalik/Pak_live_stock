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
  completedContracts: number
}

export type RecentOrderData = {
  // Basic order information (only fields used by OrderListItem component)
  id: string
  productType: FarmType
  quantity: string
  totalAmount: string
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
  // Bid information
  activeBidsCount: number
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
    level: string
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

  // Seller information (when order is confirmed and beyond)
  sellerInfo?: {
    id: string
    name: string
    level: string
    farmName: string
    farmLocation: string
    phone: string
    joinedDate?: Date
  }

  // Order lifecycle
  deliveredAt?: Date
  hasReview?: boolean

  // Cancellation information
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus

  // Bid information
  activeBidsCount: number

  // Contract information
  contractId?: string
  contractOrderSeq?: number
}

export type OrderTimelineData = {
  orderId: string
  status: OrderStatus
  isRecurringOrder?: boolean
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  timeline: {
    placedAt: Date
    confirmedAt?: Date
    dispatchedAt?: Date
    arrivedAt?: Date
    deliveredAt?: Date
    cancelledAt?: Date
    // For scheduled orders (contract)
    scheduledFor?: Date
    scheduledWindow?: string
    // For independent orders explicit pending timestamp
    pendingAt?: Date
  }
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus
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
