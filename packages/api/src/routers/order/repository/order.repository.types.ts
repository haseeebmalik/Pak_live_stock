import type {
  EggCategory,
  EggSize,
  FarmType,
  ReportCategory,
  ReportStatus,
  ReportType,
} from "@package/db"

export type CreateOrderData = {
  buyerId: string
  productType: FarmType
  productSubType: string
  quantity: string
  eggSize?: EggSize
  eggCategory?: EggCategory
  weightRangeInKgPerUnit?: string
  buyerPhone: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  deliveryLocation: string
  deliveryDate: Date
  deliveryTimeSlotStart: string
  deliveryTimeSlotEnd: string
  hasOwnVehicle: boolean
}

export type CancelOrderData = {
  orderId: string
  cancelledById: string
  reasonCategory: string
  additionalContext?: string
  isAutomatic?: boolean
}

// Order Report types
export type CreateOrderReportData = {
  orderId: string
  reportedById: string
  reportedAgainstId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo?: string
  status: ReportStatus
}

export type OrderReportWithRelations = {
  id: string
  orderId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo: string | null
  status: ReportStatus
  createdAt: Date
  order: {
    id: string
    productType: string
    quantity: string
    status: string
  }
  reportedBy: {
    id: string
    name: string | null
    email: string | null
  }
  reportedAgainst: {
    id: string
    name: string | null
    email: string | null
  }
}
