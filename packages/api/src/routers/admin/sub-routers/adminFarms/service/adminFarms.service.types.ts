import type { FarmsPaginationInput } from "./adminFarms.input"

export type GetFarmsArgs = {
  input: FarmsPaginationInput
}

export type AdminFarmListItem = {
  id: string
  name: string
  ownerId: string
  ownerName: string | null
  ownerPhone: string | null
  ownerEmail: string | null
  province: string
  district: string
  tehsil: string
  farmStatus: string
  type: string
  capacityMode: string
  capacityUnit: string
  availableSellingCapacity: string | null
  availableDailyCapacity: string | null
  totalDailyCapacity: string | null
  lastOrderDate: string | null
  createdAt: string
}
