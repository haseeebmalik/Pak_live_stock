import { z } from "zod"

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

export const locationSchema = z.object({
  address: z.string().min(1, "Address is required"),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  googleMapsUrl: z.string().url().optional(),
})

export const farmSchema = z
  .object({
    name: z
      .string()
      .min(1, "Farm name is required")
      .max(100, "Farm name must be at most 100 characters"),
    type: farmTypeSchema,
    subType: z
      .string()
      .max(50, "Sub type must be at most 50 characters")
      .optional(),
    location: locationSchema,
    tehsil: z
      .string()
      .min(1, "Tehsil is required")
      .max(100, "Tehsil must be at most 100 characters"),
    district: z
      .string()
      .min(1, "District is required")
      .max(100, "District must be at most 100 characters"),
    capacityMode: capacityModeSchema,
    capacityUnit: quantityUnitSchema,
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
  })
  .refine(
    (data) => {
      // For chicken farms, only availableSellingCapacity is required
      switch (data.type) {
        case "CHICKEN":
          return data.capacityMode === "ONE_TIME"
        case "MILK":
        case "EGG":
          // For milk and egg farms, both availableDailyCapacity and totalDailyCapacity are required
          return (
            data.capacityMode === "PER_DAY" &&
            data.totalDailyCapacity !== undefined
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

export type FarmInput = z.infer<typeof farmSchema>
export type FarmType = z.infer<typeof farmTypeSchema>
export type CapacityMode = z.infer<typeof capacityModeSchema>
export type QuantityUnit = z.infer<typeof quantityUnitSchema>
export type FarmStatus = z.infer<typeof farmStatusSchema>
export type Location = z.infer<typeof locationSchema>
