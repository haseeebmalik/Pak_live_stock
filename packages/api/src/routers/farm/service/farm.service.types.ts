import type { UserSession } from "@package/auth/types"
import type { CreateFarmInput } from "@package/validations"

export interface CreateFarmArgs {
  input: CreateFarmInput
  session: UserSession
}

export interface GetFarmByIdArgs {
  farmId: string
  session: UserSession
}

export interface GetFarmsByOwnerArgs {
  session: UserSession
}

export interface UpdateFarmArgs {
  farmId: string
  input: Partial<CreateFarmInput>
  session: UserSession
}

export interface DeleteFarmArgs {
  farmId: string
  session: UserSession
}

export interface GetFarmStatsArgs {
  farmId: string
  session: UserSession
}

export interface GetFarmDetailArgs {
  farmId: string
  session: UserSession
}

export interface GetFarmPerformanceMetricsArgs {
  farmId: string
  fromDate?: Date
  toDate?: Date
  session: UserSession
}

export interface GetFarmCapacityDataArgs {
  farmId: string
  date?: Date
  session: UserSession
}

export interface GetFarmCapacityHistoryArgs {
  farmId: string
  fromDate?: Date
  toDate?: Date
  session: UserSession
}

export interface DebugFarmCapacityRecordsArgs {
  farmId: string
  targetDate?: Date
  session: UserSession
}
