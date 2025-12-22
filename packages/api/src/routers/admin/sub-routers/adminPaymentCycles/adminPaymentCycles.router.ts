/*eslint-disable sort-imports*/
import {
  paymentCyclesPaginationInput,
  markPaymentCycleAsNotifiedInput,
} from "./service/adminPaymentCycles.input"
import { adminPaymentCyclesService } from "./service/adminPaymentCycles.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminPaymentCyclesRouter = createTRPCRouter({
  list: adminProcedure
    .input(paymentCyclesPaginationInput)
    .query(({ input }) => {
      return adminPaymentCyclesService.getPaymentCycles({ input })
    }),
  markAsNotified: adminProcedure
    .input(markPaymentCycleAsNotifiedInput)
    .mutation(({ input }) => {
      return adminPaymentCyclesService.markPaymentCycleAsNotified(input)
    }),
})
