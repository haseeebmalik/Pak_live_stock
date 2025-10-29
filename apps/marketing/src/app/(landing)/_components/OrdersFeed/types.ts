import type { EggCategory, EggSize, FarmProductType } from "@package/utils"

export type OrderListItem = {
  id: string
  productType: FarmProductType
  eggSize?: EggSize
  eggCategory?: EggCategory
  productSubType?: string
  quantity: { unit: "KG" | "DOZEN" | "LITER"; value: number }
  deliveryDate: string
  deliveryTimeSlot: { startTime: string; endTime: string; timezone?: string }
  deliveryProvince?: string
  deliveryDistrict?: string
  deliveryTehsil?: string
  mapUrl?: string
  pricePerUnit?: string | number
  isRecurringOrder: boolean
  contractId?: string | null
  weightRangeInKgPerUnit?: { min: number; max: number }
  hasOwnVehicle?: boolean
}

export type QuantityDTO =
  | { unit: "KG" | "DOZEN" | "LITER"; value: number }
  | string
  | number
  | null
  | undefined

export type OrderApiItem = {
  id: string
  productType: FarmProductType
  productSubType?: string | null
  eggSize?: EggSize | null
  eggCategory?: EggCategory | null
  quantity: QuantityDTO
  deliveryDate: string
  deliveryTimeSlot?: {
    startTime: string | null
    endTime: string | null
    timezone?: string | null
  }
  deliveryProvince?: string | null
  deliveryDistrict?: string | null
  deliveryTehsil?: string | null
  deliveryLocation?: string | null
  pricePerUnit?: string | number | null
  isRecurringOrder?: boolean | null
  contractId?: string | null
  hasOwnVehicle?: boolean | null
  weightRangeInKgPerUnit?: string | null
}

export type ContractApiItem = {
  id: string
  productType: FarmProductType
  productSubType?: string | null
  quantity?: number | string | null
  pricePerUnit?: string | number | null
  timeSlot?: { startTime: string | null; endTime: string | null }
  period?: { startDate: string; endDate?: string | null }
  deliveryProvince?: string | null
  deliveryDistrict?: string | null
  deliveryTehsil?: string | null
  deliveryLocation?: string | null
  eggSize?: EggSize | null
  eggCategory?: EggCategory | null
  weightRangeInKgPerUnit?: string | null
  hasOwnVehicle?: boolean | null
}
