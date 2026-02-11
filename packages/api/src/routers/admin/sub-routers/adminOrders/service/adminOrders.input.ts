/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { z } from "zod"
import { EggCategory, EggSize, FarmType, OrderStatus } from "@package/db"

export const ordersPaginationInput = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive().max(100),
  status: z.nativeEnum(OrderStatus).optional(),
  deliveryProvince: z.string().optional(),
  dateFrom: z.string().datetime().optional(), // ISO date string for start date
  dateTo: z.string().datetime().optional(), // ISO date string for end date
})

export type OrdersPaginationInput = z.infer<typeof ordersPaginationInput>

export const createFakeOrderInput = z.object({
  numberOfOrders: z.number().int().positive().min(1).max(100), // Number of orders to create (1-100)
  productType: z.nativeEnum(FarmType),
  productSubType: z.string().optional(),
  quantity: z.string(),
  eggSize: z.nativeEnum(EggSize).optional(),
  eggCategory: z.nativeEnum(EggCategory).optional(),
  weightRangeInKgPerUnit: z.string().optional(),
  buyerPhone: z.string(),
  deliveryProvince: z.string(), // Only province is required, district/tehsil will be auto-generated
  deliveryDate: z.string().datetime(), // ISO date string
  deliveryTimeSlotStart: z.string(),
  deliveryTimeSlotEnd: z.string(),
  hasOwnVehicle: z.boolean().default(false),
})

export type CreateFakeOrderInput = z.infer<typeof createFakeOrderInput>

export const cancelOrderInput = z.object({
  orderId: z.string().min(1),
  reasonCategory: z.string().min(1, "Reason is required"),
  additionalContext: z.string().optional(),
})

export type CancelOrderInput = z.infer<typeof cancelOrderInput>
