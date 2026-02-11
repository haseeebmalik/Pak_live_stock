import { z } from "zod"

/**
 * Order ID input schema
 * Used for endpoints that require an order ID
 */
export const orderIdSchema = z.object({
  orderId: z.string(),
})

export type OrderIdInput = z.infer<typeof orderIdSchema>

/**
 * Pagination schema for seller orders
 * Used for the getOrders endpoint - both page and limit are optional
 * When not provided, returns top 6 orders (recent orders)
 * When provided, returns paginated results
 */
export const sellerOrdersPaginationSchema = z
  .object({
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(100).optional(),
    orderId: z.string().optional(),
    productType: z.string().optional(),
    dateFilter: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.string().optional(),
  })
  .optional()

export type SellerOrdersPaginationInput = z.infer<
  typeof sellerOrdersPaginationSchema
>

/**
 * Place offer schema
 * Used for placing a offer on an order
 */
export const placeOfferSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  farmId: z.string().min(1, "Farm ID is required"),
  // Optional poultry farm management fields (required for CHICKEN offers on server side)
  flockId: z.string().min(1).optional(),
  weightPerBirdKg: z
    .number()
    .positive("Weight per bird must be greater than 0")
    .refine(
      (val) => !isNaN(val) && isFinite(val),
      "Weight must be a valid number"
    )
    .optional(),
  pricePerUnit: z
    .number()
    .positive("Price per unit must be greater than 0")
    .refine(
      (val) => !isNaN(val) && isFinite(val),
      "Price per unit must be a valid number"
    ),
  totalAmount: z
    .number()
    .positive("Total amount must be greater than 0")
    .refine(
      (val) => !isNaN(val) && isFinite(val),
      "Total amount must be a valid number"
    ),
  offersTransport: z.boolean(),
})

export type PlaceOfferInput = z.infer<typeof placeOfferSchema>

/**
 * Withdraw offer schema
 * Used for withdrawing a offer
 */
export const withdrawOfferSchema = z.object({
  offerId: z.string().min(1, "Offer ID is required"),
})

export type WithdrawOfferInput = z.infer<typeof withdrawOfferSchema>

/**
 * Pagination schema for seller activities
 * Used for the getActivities endpoint with default values
 */
export const sellerActivitiesPaginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
})

export type SellerActivitiesPaginationInput = z.infer<
  typeof sellerActivitiesPaginationSchema
>

/**
 * Accept counter offer schema
 * Used for accepting a buyer's counter offer on seller's offer
 */
export const acceptCounterOfferSchema = z.object({
  offerResponseId: z.string().min(1, "Offer response ID is required"),
})

export type AcceptCounterOfferInput = z.infer<typeof acceptCounterOfferSchema>

/**
 * Reject counter offer schema
 * Used for rejecting a buyer's counter offer on seller's offer
 */
export const rejectCounterOfferSchema = z.object({
  offerResponseId: z.string().min(1, "Offer response ID is required"),
})

export type RejectCounterOfferInput = z.infer<typeof rejectCounterOfferSchema>
