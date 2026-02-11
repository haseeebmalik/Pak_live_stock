import type { CreateFarmInput, EditFarmInput } from "@package/validations"

export interface CreateFarmData {
  ownerId: string
  farmData: CreateFarmInput
}

export interface GetFarmByIdData {
  farmId: string
}

export interface GetFarmsByOwnerData {
  ownerId: string
  productType?: string
}

export interface UpdateFarmData {
  farmId: string
  farmData: Partial<EditFarmInput>
  updatedBy?: string
  capacityAdjustment?: number
  capacityUpdateReason?: string
  capacityUpdateType?: string
}

export interface DeleteFarmData {
  farmId: string
}

export interface UpdateFarmStatusData {
  farmId: string
  farmStatus: "ACTIVE" | "INACTIVE" | "SUSPENDED"
}

export interface GetFarmDetailData {
  farmId: string
}

export interface GetFarmPerformanceMetricsData {
  farmId: string
  fromDate?: Date
  toDate?: Date
}

export interface GetFarmCapacityDataData {
  farmId: string
  date?: Date
}
