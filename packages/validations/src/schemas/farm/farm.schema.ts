/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { z } from "zod"

// Generic international phone number validation regex
// Supports E.164 format: +[country code][number] (6-15 digits total)
// Also supports local formats with country codes
const phoneRegex = /^(\+[1-9]\d{0,14}|[1-9]\d{0,14})$/

// Translation keys for farm form validation (resolved in dashboard with createFarm/editFarm namespace)
const V = {
  farmTypeRequired: "validation.farmTypeRequired",
  quantityUnitRequired: "validation.quantityUnitRequired",
  nameRequired: "validation.nameRequired",
  nameMax: "validation.nameMax",
  subTypeMax: "validation.subTypeMax",
  locationRequired: "validation.locationRequired",
  locationMax: "validation.locationMax",
  locationInvalidUrl: "validation.locationInvalidUrl",
  provinceRequired: "validation.provinceRequired",
  provinceMax: "validation.provinceMax",
  districtRequired: "validation.districtRequired",
  districtMax: "validation.districtMax",
  tehsilRequired: "validation.tehsilRequired",
  tehsilMax: "validation.tehsilMax",
  sellingCapacityMin: "validation.sellingCapacityMin",
  availableDailyCapacityMin: "validation.availableDailyCapacityMin",
  totalDailyCapacityMin: "validation.totalDailyCapacityMin",
  ownerPhoneRequired: "validation.ownerPhoneRequired",
  ownerPhoneInvalid: "validation.ownerPhoneInvalid",
  capacityUnitMismatch: "validation.capacityUnitMismatch",
  capacityAdjustmentInvalid: "validation.capacityAdjustmentInvalid",
} as const

export const farmTypeSchema = z.enum(["CHICKEN", "EGG", "MILK"], {
  required_error: V.farmTypeRequired,
})

export const capacityModeSchema = z.enum(["PER_DAY", "ONE_TIME"], {
  required_error: "Please select a capacity mode",
})

export const quantityUnitSchema = z.enum(["KG", "DOZEN", "LITER"], {
  required_error: V.quantityUnitRequired,
})

export const farmStatusSchema = z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"])

// Location schema matching database fields (uses V for form/API error messages)
export const locationSchema = z
  .string()
  .min(1, V.locationRequired)
  .max(500, V.locationMax)

// Base farm object schema (without refinements)
const farmBaseSchema = z.object({
  // Basic farm information
  name: z.string().min(1, V.nameRequired).max(100, V.nameMax),
  type: farmTypeSchema,
  subType: z.string().max(50, V.subTypeMax).optional(),

  // Location information (matching database fields)
  location: locationSchema,
  province: z.string().min(1, V.provinceRequired).max(100, V.provinceMax),
  district: z.string().min(1, V.districtRequired).max(100, V.districtMax),
  tehsil: z.string().min(1, V.tehsilRequired).max(100, V.tehsilMax),

  // Capacity configuration
  capacityMode: capacityModeSchema,
  capacityUnit: quantityUnitSchema,

  // Capacity fields (matching database schema)
  availableSellingCapacity: z.number().min(0, V.sellingCapacityMin).default(0),
  availableDailyCapacity: z
    .number()
    .min(0, V.availableDailyCapacityMin)
    .default(0),
  totalDailyCapacity: z.number().min(0, V.totalDailyCapacityMin).optional(),

  // Owner phone number (matching database field)
  ownerPhone: z
    .string()
    .min(1, V.ownerPhoneRequired)
    .regex(phoneRegex, V.ownerPhoneInvalid),

  // Optional farm status (for editing)
  farmStatus: farmStatusSchema.optional().default("ACTIVE"),
})

// Create farm schema (for new farms) - omit farmStatus before adding refinements
export const createFarmSchema = farmBaseSchema
  .omit({ farmStatus: true })
  .extend({
    // Turnstile token for spam protection
    "cf-turnstile-response": z.string().optional(),
  })
  .refine(
    (data) => {
      // Validate capacity configuration based on farm type
      switch (data.type) {
        case "CHICKEN":
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          return data.capacityMode === "PER_DAY"
        default:
          return true
      }
    },
    { message: V.capacityUnitMismatch, path: ["capacityMode"] }
  )
  .refine(
    (data) => {
      if (data.type === "CHICKEN" && data.capacityUnit !== "KG") return false
      if (data.type === "EGG" && data.capacityUnit !== "DOZEN") return false
      if (data.type === "MILK" && data.capacityUnit !== "LITER") return false
      return true
    },
    { message: V.capacityUnitMismatch, path: ["capacityUnit"] }
  )

// Comprehensive farm schema matching database schema
export const farmSchema = farmBaseSchema
  .refine(
    (data) => {
      switch (data.type) {
        case "CHICKEN":
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          return data.capacityMode === "PER_DAY"
        default:
          return true
      }
    },
    { message: V.capacityUnitMismatch, path: ["capacityMode"] }
  )
  .refine(
    (data) => {
      if (data.type === "CHICKEN" && data.capacityUnit !== "KG") return false
      if (data.type === "EGG" && data.capacityUnit !== "DOZEN") return false
      if (data.type === "MILK" && data.capacityUnit !== "LITER") return false
      return true
    },
    { message: V.capacityUnitMismatch, path: ["capacityUnit"] }
  )

// Edit farm schema (includes farmStatus and Turnstile token)
export const editFarmSchema = farmBaseSchema
  .extend({
    // Turnstile token for spam protection
    "cf-turnstile-response": z.string().optional(),
    // Optional capacity adjustment (positive to add, negative to reduce)
    capacityAdjustment: z
      .number()
      .refine((value) => Number.isFinite(value), V.capacityAdjustmentInvalid)
      .optional(),
    // Optional reason for capacity adjustment
    capacityAdjustmentReason: z.string().optional(),
  })
  .refine(
    (data) => {
      switch (data.type) {
        case "CHICKEN":
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          return data.capacityMode === "PER_DAY"
        default:
          return true
      }
    },
    { message: V.capacityUnitMismatch, path: ["capacityMode"] }
  )
  .refine(
    (data) => {
      if (data.type === "CHICKEN" && data.capacityUnit !== "KG") return false
      if (data.type === "EGG" && data.capacityUnit !== "DOZEN") return false
      if (data.type === "MILK" && data.capacityUnit !== "LITER") return false
      return true
    },
    { message: V.capacityUnitMismatch, path: ["capacityUnit"] }
  )

// Farm form schema (for frontend forms with additional fields)
// Messages are translation keys; dashboard resolves them with createFarm/editFarm namespace
export const farmFormSchema = z
  .object({
    // Basic farm information
    name: z.string().min(1, V.nameRequired).max(100, V.nameMax),
    type: farmTypeSchema,
    subType: z.string().max(50, V.subTypeMax).optional(),

    // Location information (frontend form fields)
    location: z
      .string()
      .min(1, V.locationRequired)
      .max(500, V.locationMax)
      .refine((url) => {
        if (!url) return false
        // Check if it's a valid Google Maps URL
        return (
          url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/) || // @lat,lng format
          url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/) || // q=lat,lng format
          url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/) || // ll=lat,lng format
          url.match(/maps\.app\.goo\.gl\/[a-zA-Z0-9]+/) || // Short URLs
          url.match(
            /www\.google\.com\/maps\/search\/\?api=1&query=(-?\d+\.?\d*),(-?\d+\.?\d*)/
          ) || // Search API format
          url.match(/www\.google\.com\/maps\/place\//) || // Place URLs
          url.match(/maps\.google\.com\//) // Alternative domain
        )
      }, V.locationInvalidUrl),
    province: z.string().min(1, V.provinceRequired).max(100, V.provinceMax),
    district: z.string().min(1, V.districtRequired).max(100, V.districtMax),
    tehsil: z.string().min(1, V.tehsilRequired).max(100, V.tehsilMax),

    // Capacity configuration
    capacityUnit: quantityUnitSchema,

    // Capacity fields
    availableSellingCapacity: z
      .number()
      .min(0, V.sellingCapacityMin)
      .default(0),
    totalDailyCapacity: z.number().min(0, V.totalDailyCapacityMin).optional(),

    // Owner phone number (required, populated from user profile)
    ownerPhone: z
      .string()
      .min(1, V.ownerPhoneRequired)
      .regex(phoneRegex, V.ownerPhoneInvalid),
  })
  .refine(
    (data) => {
      // Validate that capacity unit matches farm type
      if (data.type === "CHICKEN" && data.capacityUnit !== "KG") {
        return false
      } else if (data.type === "EGG" && data.capacityUnit !== "DOZEN") {
        return false
      } else if (data.type === "MILK" && data.capacityUnit !== "LITER") {
        return false
      }
      return true
    },
    {
      message: V.capacityUnitMismatch,
      path: ["capacityUnit"],
    }
  )

export type FarmInput = z.infer<typeof farmSchema>
export type CreateFarmInput = z.infer<typeof createFarmSchema>
export type EditFarmInput = z.infer<typeof editFarmSchema>
export type FarmFormInput = z.infer<typeof farmFormSchema>
export type FarmType = z.infer<typeof farmTypeSchema>
export type CapacityMode = z.infer<typeof capacityModeSchema>
export type QuantityUnit = z.infer<typeof quantityUnitSchema>
export type FarmStatus = z.infer<typeof farmStatusSchema>
export type Location = z.infer<typeof locationSchema>
