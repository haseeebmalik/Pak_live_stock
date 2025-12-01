import type {
  DeliveryFrequency,
  EggCategory,
  EggSize,
  EggSubtype,
  FarmType,
} from "@package/db"

export type CreateContractData = {
  buyerId: string
  productType: FarmType
  productSubType: string
  quantity: string
  eggSize?: EggSize
  eggCategory?: EggCategory
  eggSubtype?: EggSubtype
  weightRangeInKgPerUnit?: string
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  buyerPhone: string
  deliveryFrequency: DeliveryFrequency
  startDate: Date
  endDate: Date
  deliveryTimeSlotStart: string
  deliveryTimeSlotEnd: string
  hasOwnVehicle: boolean
}
