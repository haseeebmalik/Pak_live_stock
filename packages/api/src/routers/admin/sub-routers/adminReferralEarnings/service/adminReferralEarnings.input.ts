/*eslint-disable import/order, sort-imports*/
import { z } from "zod"
import { ReferralEarningStatus, PaymentMethod } from "@package/db"

export const referralEarningsPaginationInput = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive().max(100),
  status: z.nativeEnum(ReferralEarningStatus).optional(),
  referrerId: z.string().optional(),
  minPendingAmount: z.number().positive().optional(),
})

export type ReferralEarningsPaginationInput = z.infer<
  typeof referralEarningsPaginationInput
>

export const payReferralEarningsInput = z.object({
  referrerId: z.string(),
  amount: z.number().positive(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  accountNumber: z.string().optional(),
  accountName: z.string().optional(),
  qrCodeUrl: z.string().url().optional(),
  transactionId: z.string().min(1, "Transaction ID is required"),
})

export type PayReferralEarningsInput = z.infer<typeof payReferralEarningsInput>
