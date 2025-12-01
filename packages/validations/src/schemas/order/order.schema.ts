import { z } from "zod"

// Generic international phone number validation regex
// Supports E.164 format: +[country code][number] (6-15 digits total)
// Also supports local formats with country codes
const phoneRegex = /^(\+[1-9]\d{0,14}|[1-9]\d{0,14})$/

export const orderSchema = z
  .object({
    // Product Information (Required)
    productType: z.enum(["CHICKEN", "EGG", "MILK"], {
      required_error: "Product type is required",
    }),
    productSubType: z.string().min(1, "Product subtype is required"),

    // Optional product specifications
    eggSize: z.enum(["SMALL", "MEDIUM", "LARGE", "EXTRA_LARGE"]).optional(),
    weightRangeInKgPerUnit: z.enum(["1-2kg", "2-3kg", "3-4kg"]).optional(),
    eggCategory: z.enum(["TABLE_EGGS", "HATCHING_EGGS"]).optional(),

    // Quantity (Required) - Schema expects String
    quantity: z
      .string()
      .min(1, "Quantity is required")
      .refine((val) => {
        const num = parseInt(val, 10)
        return !isNaN(num) && num >= 100
      }, "Minimum quantity is 100"),

    // Delivery Information (Required)
    deliveryDate: z.date({
      required_error: "Delivery date is required",
    }),
    deliveryTimeSlotStart: z.string().min(1, "Start time is required"),
    deliveryTimeSlotEnd: z.string().min(1, "End time is required"),

    // Address Information (Required)
    deliveryLocation: z.string().min(1, "Delivery location is required"),

    // Location Details (Required) - Using exact database field names
    deliveryProvince: z.string().min(1, "Province is required"),
    deliveryDistrict: z.string().min(1, "District is required"),
    deliveryTehsil: z.string().min(1, "Tehsil is required"),

    // Transport Option (Required) - Schema expects Boolean, but we'll convert from "yes"/"no"
    hasOwnVehicle: z.enum(["yes", "no"], {
      required_error: "Transport option is required",
    }),

    // Phone Number (Required) - Using exact database field name
    buyerPhone: z
      .string()
      .min(1, "Phone number is required")
      .refine((val) => {
        if (!val || val.trim() === "") return false

        // Check if it matches basic international format
        if (!phoneRegex.test(val)) return false

        // For Pakistani numbers, handle the leading zero logic
        if (val.startsWith("+92")) {
          const localNumber = val.replace("+92", "")
          return localNumber.length === 10 && /^[0-9]{10}$/.test(localNumber)
        }

        // For other international numbers, basic validation
        if (val.startsWith("+")) {
          const numberPart = val.substring(1)
          return (
            numberPart.length >= 6 &&
            numberPart.length <= 15 &&
            /^[0-9]+$/.test(numberPart)
          )
        }

        // For local numbers (without country code), assume Pakistani format
        if (/^[0-9]+$/.test(val)) {
          // If it starts with 0, it's Pakistani local format
          if (val.startsWith("0")) {
            return val.length === 11 && /^0[0-9]{10}$/.test(val)
          }
          // If it doesn't start with 0, assume it's Pakistani without leading zero
          return val.length === 10 && /^[0-9]{10}$/.test(val)
        }

        return false
      }, "Please enter a valid phone number (e.g., +923001234567 or 03001234567)"),

    // Turnstile token (optional for REST API compatibility)
    "cf-turnstile-response": z.string().optional(),
  })
  .refine(
    (data) => {
      // Validate time slot duration (minimum 2 hours)
      if (data.deliveryTimeSlotStart && data.deliveryTimeSlotEnd) {
        // Parse time strings (handle both HH:MM and HH:MM:SS formats)
        const parseTime = (timeStr: string) => {
          const parts = timeStr.split(":")
          const hours = parseInt(parts[0], 10)
          const minutes = parseInt(parts[1], 10)
          return hours * 60 + minutes
        }

        const startMinutes = parseTime(data.deliveryTimeSlotStart)
        const endMinutes = parseTime(data.deliveryTimeSlotEnd)

        // Calculate difference in minutes
        let diffInMinutes = endMinutes - startMinutes

        // Handle case where end time is next day (crossing midnight)
        if (diffInMinutes <= 0) {
          diffInMinutes += 24 * 60 // Add 24 hours in minutes
        }

        // Must be at least 2 hours (120 minutes) and not the same time
        return diffInMinutes >= 120 && startMinutes !== endMinutes
      }
      return true
    },
    {
      message: "Time slot must be at least 2 hours and cannot be the same time",
      path: ["deliveryTimeSlotEnd"],
    }
  )
  .refine(
    (data) => {
      // Validate egg category is required for eggs
      if (data.productType === "EGG" && !data.eggCategory) {
        return false
      }
      return true
    },
    {
      message: "Egg category is required for egg products",
      path: ["eggCategory"],
    }
  )
  .refine(
    (data) => {
      // Validate egg size is required for eggs
      if (data.productType === "EGG" && !data.eggSize) {
        return false
      }
      return true
    },
    {
      message: "Egg size is required for egg products",
      path: ["eggSize"],
    }
  )
  .refine(
    (data) => {
      // Validate weight range is required for chicken
      if (data.productType === "CHICKEN" && !data.weightRangeInKgPerUnit) {
        return false
      }
      return true
    },
    {
      message: "Weight range is required for chicken products",
      path: ["weightRangeInKgPerUnit"],
    }
  )

export type OrderInput = z.infer<typeof orderSchema>

// Cancel Order schema (inlined)
export const cancelOrderSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  reason: z.string().min(1, "Reason is required").max(1000),
  additionalContext: z.string().max(1000).optional(),
  // Turnstile token is required; backend may bypass in dev per env
  "cf-turnstile-response": z.string().min(1, "Turnstile token is required"),
})

export type CancelOrderInput = z.infer<typeof cancelOrderSchema>

// Order Report schemas
export const createReportSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  reportType: z.enum([
    "BUYER_REPORTS_SELLER",
    "SELLER_REPORTS_BUYER",
    "MUTUAL_DISPUTE",
  ]),
  category: z.enum([
    // Product/Service Issues
    "QUALITY_ISSUE",
    "DELIVERY_ISSUE",
    "QUANTITY_ISSUE",
    "PRICING_DISPUTE",
    "NON_DELIVERY",
    "MISREPRESENTATION",
    "CONTRACT_BREACH",

    // Behavioral Issues (can apply to both buyer/seller)
    "COMMUNICATION",
    "UNPROFESSIONAL",
    "FRAUD_CONCERN",
    "POLICY_VIOLATION",

    // Buyer-specific Issues (when seller reports buyer)
    "PAYMENT_ISSUE",
    "FALSE_CLAIMS",
    "HARASSMENT",

    // General
    "OTHER",
  ]),
  reason: z.string().min(1, "Reason is required").max(1000),
  additionalInfo: z.string().max(1000).optional(),
  "cf-turnstile-response": z.string().min(1, "Turnstile token is required"),
})

export type CreateReportInput = z.infer<typeof createReportSchema>

// Review schemas
export const createReviewSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  rating: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  comment: z.string().max(1000).optional(),
})

export type CreateReviewInput = z.infer<typeof createReviewSchema>
