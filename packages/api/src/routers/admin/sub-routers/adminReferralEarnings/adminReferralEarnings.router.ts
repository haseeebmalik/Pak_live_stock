/*eslint-disable import/order, sort-imports*/
import {
  referralEarningsPaginationInput,
  payReferralEarningsInput,
} from "./service/adminReferralEarnings.input"
import { adminReferralEarningsService } from "./service/adminReferralEarnings.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"
import { z } from "zod"

export const adminReferralEarningsRouter = createTRPCRouter({
  list: adminProcedure
    .input(referralEarningsPaginationInput)
    .query(({ input }) => {
      return adminReferralEarningsService.getReferralEarnings({ input })
    }),
  pay: adminProcedure.input(payReferralEarningsInput).mutation(({ input }) => {
    return adminReferralEarningsService.payReferralEarnings(input)
  }),
  getPending: adminProcedure
    .input(z.object({ referrerId: z.string() }))
    .query(({ input }) => {
      return adminReferralEarningsService.getPendingEarningsForReferrer(
        input.referrerId
      )
    }),
})
