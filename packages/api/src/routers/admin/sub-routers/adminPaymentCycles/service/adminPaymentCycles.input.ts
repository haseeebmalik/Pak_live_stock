/*eslint-disable import/order*/
import { z } from "zod"
import { CommissionPaymentStatus } from "@package/db"

export const paymentCyclesPaginationInput = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive().max(100),
  status: z
    .nativeEnum(CommissionPaymentStatus)
    .optional()
    .default(CommissionPaymentStatus.ACTIVE),
  sellerId: z.string().optional(),
})

export type PaymentCyclesPaginationInput = z.infer<
  typeof paymentCyclesPaginationInput
>

export const markPaymentCycleAsNotifiedInput = z.object({
  cycleId: z.string(),
})

export type MarkPaymentCycleAsNotifiedInput = z.infer<
  typeof markPaymentCycleAsNotifiedInput
>
