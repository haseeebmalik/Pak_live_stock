/*eslint-disable import/order, sort-imports*/
import type { Prisma, PoultryExpenseCategory } from "@package/db"

export type CreatePoultryFlockData = {
  farmId: string
  name: string
  placedAt: Date
  initialAgeDays: number
  initialChickCount: number
  /** Per-chick price in PKR; if set, a CHICKS expense is created for placement cost. */
  perChickPrice?: number
  /** If true, flock is created with status READY_FOR_SALE and readyForSaleAt set. */
  markReadyForSale?: boolean
  /** Required when markReadyForSale; used for weight entry and farm capacity sync (in same transaction). */
  estimatedAvgWeightKg?: number
  /** Optional; used as updatedBy for farm capacity history when syncing capacity. */
  updatedBy?: string
  breed?: string | null
  supplier?: string | null
  note?: string | null
}

export type ListPoultryFlocksArgs = {
  farmId: string
  page?: number
  limit?: number
  search?: string
}

export type AddPoultryExpenseData = {
  farmId: string
  flockId?: string
  category: PoultryExpenseCategory
  customCategory?: string | null
  amount: Prisma.Decimal | number
  occurredAt?: Date
  description?: string | null
}

export type AddPoultryMortalityData = {
  flockId: string
  deadCount: number
  occurredAt?: Date
  cause?: string | null
  note?: string | null
}

export type AddPoultryWeightEntryData = {
  flockId: string
  avgWeightKg: Prisma.Decimal | number
  measuredAt?: Date
  sampleCount: number
  note?: string | null
}

export type ClosePoultryFlockData = {
  flockId: string
  closedAt?: Date
}

export type MarkReadyForSaleData = {
  flockId: string
  readyForSaleAt?: Date
  avgWeightKgOverride: number
  /** Optional; used as updatedBy for farm capacity history when syncing capacity. */
  updatedBy?: string
}

export type SyncCapacityFromFlockData = {
  flockId: string
  mode: "INCREMENT" | "SET"
}

export type AddOutsideSaleData = {
  flockId: string
  soldAt?: Date
  soldKg?: number
  totalAmount: number
  soldBirdCount: number
  remainingKgAfter?: number
  remainingBirdsAfter?: number
  note?: string | null
  markFlockSoldOut: boolean
}

export type CreatePoultryNoteData = {
  farmId: string
  flockId?: string | null
  title?: string | null
  content: string
}

export type UpdatePoultryNoteData = {
  noteId: string
  title?: string | null
  content: string
}

export type ListPoultryNotesArgs = {
  farmId: string
  flockId?: string
  page?: number
  limit?: number
}
