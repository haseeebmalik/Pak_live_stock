/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { z } from "zod"

// Generic international phone number validation regex
// Supports E.164 format: +[country code][number] (6-15 digits total)
// Also supports local formats with country codes
const phoneRegex = /^(\+[1-9]\d{0,14}|[1-9]\d{0,14})$/

export const farmTypeSchema = z.enum(["CHICKEN", "EGG", "MILK"], {
  required_error: "Please select a farm type",
})

export const capacityModeSchema = z.enum(["PER_DAY", "ONE_TIME"], {
  required_error: "Please select a capacity mode",
})

export const quantityUnitSchema = z.enum(["KG", "DOZEN", "LITER"], {
  required_error: "Please select a quantity unit",
})

export const farmStatusSchema = z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"])

// Location schema matching database fields
export const locationSchema = z
  .string()
  .min(1, "Location is required")
  .max(500, "Location must be at most 500 characters")

// Base farm object schema (without refinements)
const farmBaseSchema = z.object({
  // Basic farm information
  name: z
    .string()
    .min(1, "Farm name is required")
    .max(100, "Farm name must be at most 100 characters"),
  type: farmTypeSchema,
  subType: z
    .string()
    .max(50, "Sub type must be at most 50 characters")
    .optional(),

  // Location information (matching database fields)
  location: locationSchema,
  province: z
    .string()
    .min(1, "Province is required")
    .max(100, "Province must be at most 100 characters"),
  district: z
    .string()
    .min(1, "District is required")
    .max(100, "District must be at most 100 characters"),
  tehsil: z
    .string()
    .min(1, "Tehsil is required")
    .max(100, "Tehsil must be at most 100 characters"),

  // Capacity configuration
  capacityMode: capacityModeSchema,
  capacityUnit: quantityUnitSchema,

  // Capacity fields (matching database schema)
  availableSellingCapacity: z
    .number()
    .min(0, "Available selling capacity must be non-negative")
    .default(0),
  availableDailyCapacity: z
    .number()
    .min(0, "Available daily capacity must be non-negative")
    .default(0),
  totalDailyCapacity: z
    .number()
    .min(0, "Total daily capacity must be non-negative")
    .optional(),

  // Owner phone number (matching database field)
  ownerPhone: z
    .string()
    .min(1, "Owner phone number is required")
    .regex(phoneRegex, "Please enter a valid phone number"),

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
          // Chicken farms use ONE_TIME capacity mode
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          // Milk and egg farms use PER_DAY capacity mode
          return (
            data.capacityMode === "PER_DAY" &&
            data.totalDailyCapacity !== undefined &&
            data.totalDailyCapacity >= 100
          )
        default:
          return true
      }
    },
    {
      message: "Invalid capacity configuration for farm type",
      path: ["capacityMode"],
    }
  )
  .refine(
    (data) => {
      // Validate capacity values based on farm type
      if (data.type === "CHICKEN") {
        // For chicken farms, availableSellingCapacity minimum is 100kg
        return data.availableSellingCapacity >= 100
      } else if (data.type === "MILK" || data.type === "EGG") {
        // For milk/egg farms, availableDailyCapacity should be > 0
        return data.availableDailyCapacity > 0
      }
      return true
    },
    {
      message:
        "Available selling capacity must be at least 100kg for chicken farms",
      path: ["availableSellingCapacity"],
    }
  )
  .refine(
    (data) => {
      // Validate totalDailyCapacity minimums based on farm type
      if (data.type === "EGG") {
        // For egg farms, totalDailyCapacity minimum is 100 Dozen
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      } else if (data.type === "MILK") {
        // For milk farms, totalDailyCapacity minimum is 100L
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      }
      return true
    },
    {
      message:
        "Total daily capacity must be at least 100 for egg (Dozen) and milk (Liters) farms",
      path: ["totalDailyCapacity"],
    }
  )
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
      message:
        "Capacity unit must match the farm type (Chicken: KG, Egg: DOZEN, Milk: LITER)",
      path: ["capacityUnit"],
    }
  )

// Comprehensive farm schema matching database schema
export const farmSchema = farmBaseSchema
  .refine(
    (data) => {
      // Validate capacity configuration based on farm type
      switch (data.type) {
        case "CHICKEN":
          // Chicken farms use ONE_TIME capacity mode
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          // Milk and egg farms use PER_DAY capacity mode
          return (
            data.capacityMode === "PER_DAY" &&
            data.totalDailyCapacity !== undefined &&
            data.totalDailyCapacity >= 100
          )
        default:
          return true
      }
    },
    {
      message: "Invalid capacity configuration for farm type",
      path: ["capacityMode"],
    }
  )
  .refine(
    (data) => {
      // Validate capacity values based on farm type
      if (data.type === "CHICKEN") {
        // For chicken farms, availableSellingCapacity minimum is 100kg
        return data.availableSellingCapacity >= 100
      } else if (data.type === "MILK" || data.type === "EGG") {
        // For milk/egg farms, availableDailyCapacity should be > 0
        return data.availableDailyCapacity > 0
      }
      return true
    },
    {
      message:
        "Available selling capacity must be at least 100kg for chicken farms",
      path: ["availableSellingCapacity"],
    }
  )
  .refine(
    (data) => {
      // Validate totalDailyCapacity minimums based on farm type
      if (data.type === "EGG") {
        // For egg farms, totalDailyCapacity minimum is 100 Dozen
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      } else if (data.type === "MILK") {
        // For milk farms, totalDailyCapacity minimum is 100L
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      }
      return true
    },
    {
      message:
        "Total daily capacity must be at least 100 for egg (Dozen) and milk (Liters) farms",
      path: ["totalDailyCapacity"],
    }
  )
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
      message:
        "Capacity unit must match the farm type (Chicken: KG, Egg: DOZEN, Milk: LITER)",
      path: ["capacityUnit"],
    }
  )

// Edit farm schema (includes farmStatus and Turnstile token)
export const editFarmSchema = farmBaseSchema
  .extend({
    // Turnstile token for spam protection
    "cf-turnstile-response": z.string().optional(),
  })
  .refine(
    (data) => {
      // Validate capacity configuration based on farm type
      switch (data.type) {
        case "CHICKEN":
          // Chicken farms use ONE_TIME capacity mode
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          // Milk and egg farms use PER_DAY capacity mode
          return (
            data.capacityMode === "PER_DAY" &&
            data.totalDailyCapacity !== undefined &&
            data.totalDailyCapacity >= 100
          )
        default:
          return true
      }
    },
    {
      message: "Invalid capacity configuration for farm type",
      path: ["capacityMode"],
    }
  )
  .refine(
    (data) => {
      // Validate capacity values based on farm type
      if (data.type === "CHICKEN") {
        // For chicken farms, availableSellingCapacity minimum is 100kg
        return data.availableSellingCapacity >= 100
      } else if (data.type === "MILK" || data.type === "EGG") {
        // For milk/egg farms, availableDailyCapacity should be > 0
        return data.availableDailyCapacity > 0
      }
      return true
    },
    {
      message:
        "Available selling capacity must be at least 100kg for chicken farms",
      path: ["availableSellingCapacity"],
    }
  )
  .refine(
    (data) => {
      // Validate totalDailyCapacity minimums based on farm type
      if (data.type === "EGG") {
        // For egg farms, totalDailyCapacity minimum is 100 Dozen
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      } else if (data.type === "MILK") {
        // For milk farms, totalDailyCapacity minimum is 100L
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      }
      return true
    },
    {
      message:
        "Total daily capacity must be at least 100 for egg (Dozen) and milk (Liters) farms",
      path: ["totalDailyCapacity"],
    }
  )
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
      message:
        "Capacity unit must match the farm type (Chicken: KG, Egg: DOZEN, Milk: LITER)",
      path: ["capacityUnit"],
    }
  )

// Farm form schema (for frontend forms with additional fields)
export const farmFormSchema = z
  .object({
    // Basic farm information
    name: z
      .string()
      .min(1, "Farm name is required")
      .max(100, "Farm name must be at most 100 characters"),
    type: farmTypeSchema,
    subType: z
      .string()
      .max(50, "Sub type must be at most 50 characters")
      .optional(),

    // Location information (frontend form fields)
    location: z
      .string()
      .min(1, "Location is required")
      .max(500, "Location must be at most 500 characters")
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
      }, "Please enter a valid Google Maps URL"),
    province: z
      .string()
      .min(1, "Province is required")
      .max(100, "Province must be at most 100 characters"),
    district: z
      .string()
      .min(1, "District is required")
      .max(100, "District must be at most 100 characters"),
    tehsil: z
      .string()
      .min(1, "Tehsil is required")
      .max(100, "Tehsil must be at most 100 characters"),

    // Capacity configuration
    capacityUnit: quantityUnitSchema,

    // Capacity fields
    availableSellingCapacity: z
      .number()
      .min(0, "Available selling capacity must be non-negative")
      .default(0),
    totalDailyCapacity: z
      .number()
      .min(0, "Total daily capacity must be non-negative")
      .optional(),

    // Owner phone number (required, populated from user profile)
    ownerPhone: z
      .string()
      .min(1, "Phone number is required for farm registration")
      .regex(phoneRegex, "Please enter a valid phone number"),
  })
  .refine(
    (data) => {
      // Validate capacity based on farm type
      if (data.type === "CHICKEN") {
        // For chicken farms, availableSellingCapacity minimum is 100kg
        return data.availableSellingCapacity >= 100
      } else if (data.type === "MILK" || data.type === "EGG") {
        // For milk/egg farms, totalDailyCapacity minimum is 100
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      }
      return true
    },
    {
      message:
        "Available selling capacity must be at least 100kg for chicken farms",
      path: ["availableSellingCapacity"],
    }
  )
  .refine(
    (data) => {
      // Validate totalDailyCapacity minimums for egg and milk farms
      if (data.type === "EGG") {
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      } else if (data.type === "MILK") {
        return (
          data.totalDailyCapacity !== undefined &&
          data.totalDailyCapacity >= 100
        )
      }
      return true
    },
    {
      message:
        "Total daily capacity must be at least 100 Dozen for egg farms and 100L for milk farms",
      path: ["totalDailyCapacity"],
    }
  )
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
      message:
        "Capacity unit must match the farm type (Chicken: KG, Egg: DOZEN, Milk: LITER)",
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
