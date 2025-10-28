import type { EggCategory, EggSize, FarmType } from "@package/db"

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
