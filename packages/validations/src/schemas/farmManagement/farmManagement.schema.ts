import { z } from "zod"

// NOTE: We keep the existing poultry.* translation keys to avoid breaking i18n.
const V = {
  nameRequired: "poultry.validation.nameRequired",
  nameMax: "poultry.validation.nameMax",
  placedAtRequired: "poultry.validation.placedAtRequired",
  initialChickCountMin: "poultry.validation.initialChickCountMin",
  initialAgeMin: "poultry.validation.initialAgeMin",
  initialAgeMax: "poultry.validation.initialAgeMax",
  amountMin: "poultry.validation.amountMin",
  deadCountMin: "poultry.validation.deadCountMin",
  avgWeightMin: "poultry.validation.avgWeightMin",
  sampleCountMin: "poultry.validation.sampleCountMin",
  breedMax: "poultry.validation.breedMax",
  supplierMax: "poultry.validation.supplierMax",
  noteMax: "poultry.validation.noteMax",
  noteTitleRequired: "poultry.validation.noteTitleRequired",
  noteContentRequired: "poultry.validation.noteContentRequired",
  noteContentMax: "poultry.validation.noteContentMax",
  noteTitleMax: "poultry.validation.noteTitleMax",
} as const

/** Max age in days for chicks at placement (e.g. ~2 years for layers). */
const CHICK_AGE_DAYS_MAX = 730

export const poultryFlockStatusSchema = z.enum([
  "ACTIVE",
  "READY_FOR_SALE",
  "SOLD_OUT",
])

export const poultryExpenseCategorySchema = z.enum([
  "CHICKS",
  "FEED",
  "MEDICINE",
  "WOOD",
  "LABOUR",
  "ELECTRICITY",
  "WATER",
  "VACCINE",
  "TRANSPORT",
  "RENT",
  "OTHER",
])

export const poultrySaleChannelSchema = z.enum([
  "VITOFARMS",
  "OUTSIDE",
  "ADJUSTMENT",
])

export const createPoultryFlockSchema = z
  .object({
    farmId: z.string(),
    name: z.string().min(1, V.nameRequired).max(120, V.nameMax),
    placedAt: z.date({ required_error: V.placedAtRequired }),
    /** How many days old the chicks were when placed (0 = day-old chicks). */
    initialAgeDays: z
      .number()
      .int()
      .min(0, V.initialAgeMin)
      .max(CHICK_AGE_DAYS_MAX, V.initialAgeMax)
      .default(0),
    initialChickCount: z.number().int().min(1, V.initialChickCountMin),
    /** Per-chick price in PKR; if set, a CHICKS expense is recorded for placement cost. */
    perChickPrice: z.number().min(0).optional(),
    /** If true, flock is created with status READY_FOR_SALE (e.g. when chicks age > 40 and seller wants to sell directly). */
    markReadyForSale: z.boolean().optional(),
    /** Required when markReadyForSale is true. Used to add a weight entry and sync farm selling capacity. */
    estimatedAvgWeightKg: z.number().min(0, V.avgWeightMin).optional(),
    breed: z.string().max(120, V.breedMax).optional(),
    supplier: z.string().max(120, V.supplierMax).optional(),
    note: z.string().max(1000, V.noteMax).optional(),
  })
  .refine(
    (data) =>
      !data.markReadyForSale ||
      (data.estimatedAvgWeightKg != null && data.estimatedAvgWeightKg > 0),
    {
      message: "poultry.validation.estimatedWeightRequiredWhenReady",
      path: ["estimatedAvgWeightKg"],
    }
  )

export const listPoultryFlocksSchema = z.object({
  farmId: z.string(),
  /** 1-indexed page number (like orders pagination) */
  page: z.number().int().min(1).optional(),
  /** Page size */
  limit: z.number().int().min(1).max(50).optional(),
  /** Filter flocks by name (case-insensitive contains) */
  search: z.string().trim().min(1).max(120).optional(),
})

export const getPoultryFlockDetailSchema = z.object({
  flockId: z.string(),
})

export const addPoultryExpenseSchema = z.object({
  farmId: z.string(),
  flockId: z.string().optional(),
  category: poultryExpenseCategorySchema,
  customCategory: z.string().max(120).optional(),
  amount: z.number().min(0, V.amountMin),
  occurredAt: z.date().optional(),
  description: z.string().max(500).optional(),
})

export const addPoultryMortalitySchema = z.object({
  flockId: z.string(),
  deadCount: z.number().int().min(1, V.deadCountMin),
  occurredAt: z.date().optional(),
  cause: z.string().max(200).optional(),
  note: z.string().max(500).optional(),
})

export const addPoultryWeightEntrySchema = z.object({
  flockId: z.string(),
  avgWeightKg: z.number().min(0, V.avgWeightMin),
  measuredAt: z.date().optional(),
  sampleCount: z.number().int().min(1, V.sampleCountMin).default(1),
  note: z.string().max(500).optional(),
})

export const closePoultryFlockSchema = z.object({
  flockId: z.string(),
  closedAt: z.date().optional(),
})

export const deletePoultryFlockSchema = z.object({
  flockId: z.string().min(1),
})

export const markReadyForSaleSchema = z.object({
  flockId: z.string(),
  readyForSaleAt: z.date().optional(),
  /** Required when marking ready. Used to record weight and update farm selling capacity. */
  avgWeightKgOverride: z.number().min(0, V.avgWeightMin),
})

export const syncFarmCapacityFromFlockSchema = z.object({
  flockId: z.string(),
  mode: z.enum(["INCREMENT", "SET"]).default("INCREMENT"),
})

export const addOutsideSaleSchema = z.object({
  flockId: z.string(),
  soldAt: z.date().optional(),
  soldKg: z.number().min(0).optional(),
  totalAmount: z.number().min(0, V.amountMin),
  soldBirdCount: z.number().int().min(0),
  remainingKgAfter: z.number().min(0).optional(),
  remainingBirdsAfter: z.number().int().min(0).optional(),
  note: z.string().max(1000).optional(),
  markFlockSoldOut: z.boolean().default(false),
})

export const cancelPoultryExpenseSchema = z.object({
  expenseId: z.string(),
})

export const cancelPoultryMortalitySchema = z.object({
  eventId: z.string(),
})

export const createPoultryNoteSchema = z.object({
  farmId: z.string(),
  flockId: z.string().optional(),
  title: z.string().min(1, V.noteTitleRequired).max(200, V.noteTitleMax),
  content: z.string().min(1, V.noteContentRequired).max(2000, V.noteContentMax),
})

export const updatePoultryNoteSchema = z.object({
  noteId: z.string(),
  title: z.string().min(1, V.noteTitleRequired).max(200, V.noteTitleMax),
  content: z.string().min(1, V.noteContentRequired).max(2000, V.noteContentMax),
})

export const deletePoultryNoteSchema = z.object({
  noteId: z.string(),
})

export const listPoultryNotesSchema = z.object({
  farmId: z.string(),
  flockId: z.string().optional(),
  /** 1-indexed page number */
  page: z.number().int().min(1).optional(),
  /** Page size */
  limit: z.number().int().min(1).max(100).optional(),
})

export const getPoultryNoteSchema = z.object({
  noteId: z.string(),
})

export type CreatePoultryFlockInput = z.infer<typeof createPoultryFlockSchema>
export type ListPoultryFlocksInput = z.infer<typeof listPoultryFlocksSchema>
export type AddPoultryExpenseInput = z.infer<typeof addPoultryExpenseSchema>
export type AddPoultryMortalityInput = z.infer<typeof addPoultryMortalitySchema>
export type AddPoultryWeightEntryInput = z.infer<
  typeof addPoultryWeightEntrySchema
>
export type ClosePoultryFlockInput = z.infer<typeof closePoultryFlockSchema>
export type DeletePoultryFlockInput = z.infer<typeof deletePoultryFlockSchema>
export type MarkReadyForSaleInput = z.infer<typeof markReadyForSaleSchema>
export type SyncFarmCapacityFromFlockInput = z.infer<
  typeof syncFarmCapacityFromFlockSchema
>
export type AddOutsideSaleInput = z.infer<typeof addOutsideSaleSchema>
export type GetPoultryFlockDetailInput = z.infer<
  typeof getPoultryFlockDetailSchema
>
export type CancelPoultryExpenseInput = z.infer<
  typeof cancelPoultryExpenseSchema
>
export type CancelPoultryMortalityInput = z.infer<
  typeof cancelPoultryMortalitySchema
>
export type CreatePoultryNoteInput = z.infer<typeof createPoultryNoteSchema>
export type UpdatePoultryNoteInput = z.infer<typeof updatePoultryNoteSchema>
export type DeletePoultryNoteInput = z.infer<typeof deletePoultryNoteSchema>
export type ListPoultryNotesInput = z.infer<typeof listPoultryNotesSchema>
export type GetPoultryNoteInput = z.infer<typeof getPoultryNoteSchema>
