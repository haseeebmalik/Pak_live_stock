/*eslint-disable sort-imports*/
import {
  referralPaymentsPaginationInput,
  updateReferralPaymentStatusInput,
} from "./service/adminReferralPayments.input"
import { adminReferralPaymentsService } from "./service/adminReferralPayments.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminReferralPaymentsRouter = createTRPCRouter({
  list: adminProcedure
    .input(referralPaymentsPaginationInput)
    .query(({ input }) => {
      return adminReferralPaymentsService.getReferralPayments({ input })
    }),
  updateStatus: adminProcedure
    .input(updateReferralPaymentStatusInput)
    .mutation(({ input }) => {
      return adminReferralPaymentsService.updateReferralPaymentStatus(input)
    }),
})
