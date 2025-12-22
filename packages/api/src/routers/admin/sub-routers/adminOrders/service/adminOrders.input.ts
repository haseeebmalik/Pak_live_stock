/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { z } from "zod"
import { OrderStatus } from "@package/db"

export const ordersPaginationInput = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive().max(100),
  status: z.nativeEnum(OrderStatus).optional(),
  deliveryProvince: z.string().optional(),
  dateFrom: z.string().datetime().optional(), // ISO date string for start date
  dateTo: z.string().datetime().optional(), // ISO date string for end date
})

export type OrdersPaginationInput = z.infer<typeof ordersPaginationInput>
