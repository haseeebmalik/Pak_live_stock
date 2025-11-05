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
  // Basic order information
  id: string
  buyerId: string
  farmId: string | null
  productType: FarmType
  productSubType: string | null
  quantity: string
  totalAmount: string
  pricePerUnit?: number
  status: OrderStatus
  createdAt: Date
  updatedAt: Date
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

  // Seller information (when order is confirmed and beyond)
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

  // Order lifecycle
  deliveredAt?: string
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
