import type {
  ActivityType,
  EggCategory,
  EggSize,
  FarmType,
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
  // Bid information for UI calculations
  activeBidsCount: number
  // Cancellation information for UI logic
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  // Delivery address information
  deliveryLocation: string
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

  // Seller information (when order is confirmed and beyond)
  sellerInfo?: {
    id: string
    name: string
    level: string
    farmName: string
    farmLocation: string
    phone: string
    joinedDate?: string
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

export type GetOrderTimelineArgs = {
  userId: string
  orderId: string
}

export type GetAllOrdersArgs = {
  userId: string
  page?: number
  limit?: number
  status?: string
  search?: string
  farmFilter?: string
  dateFilter?: string
  startDate?: string
  endDate?: string
}

export type GetAllOrdersResponse = {
  orders: RecentOrder[]
  totalCount: number
  currentPage: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export type OrderTimeline = {
  orderId: string
  status: OrderStatus
  isRecurringOrder?: boolean
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  timeline: {
    placedAt: string
    confirmedAt?: string
    dispatchedAt?: string
    arrivedAt?: string
    deliveredAt?: string
    cancelledAt?: string
    // For scheduled orders (contract)
    scheduledFor?: string
    scheduledWindow?: string
    // For independent orders explicit pending timestamp
    pendingAt?: string
  }
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: OrderStatus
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
  createdAt: string
}

export type GetActivitiesResponse = {
  activities: Activity[]
  totalCount: number
  currentPage: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}
