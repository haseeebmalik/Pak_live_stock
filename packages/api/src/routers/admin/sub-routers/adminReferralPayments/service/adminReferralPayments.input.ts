/*eslint-disable import/order*/
import { z } from "zod"
import { ReferralWithdrawalStatus } from "@package/db"

export const referralPaymentsPaginationInput = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive().max(100),
  status: z.nativeEnum(ReferralWithdrawalStatus).optional(),
  referrerId: z.string().optional(),
})

export type ReferralPaymentsPaginationInput = z.infer<
  typeof referralPaymentsPaginationInput
>

export const updateReferralPaymentStatusInput = z.object({
  withdrawalId: z.string(),
  status: z.nativeEnum(ReferralWithdrawalStatus),
  transactionId: z.string().optional(),
  failureReason: z.string().optional(),
})

export type UpdateReferralPaymentStatusInput = z.infer<
  typeof updateReferralPaymentStatusInput
>
