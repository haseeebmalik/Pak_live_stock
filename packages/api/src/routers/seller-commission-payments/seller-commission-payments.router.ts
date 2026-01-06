import { z } from "zod"

import { createTRPCRouter, protectedProcedure } from "../../trpc"
import { sellerCommissionPaymentsService } from "./service/seller-commission-payments.service"

export const sellerCommissionPaymentsRouter = createTRPCRouter({
  /**
   * Create a SafePay checkout session for paying a commission cycle
   */
  createCheckout: protectedProcedure
    .input(
      z.object({
        cycleId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerCommissionPaymentsService.createCheckout({
        userId: ctx.session.user.id,
        cycleId: input.cycleId,
      })
    }),

  /**
   * Get payment status for a commission cycle
   */
  getPaymentStatus: protectedProcedure
    .input(
      z.object({
        cycleId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return sellerCommissionPaymentsService.getPaymentStatus({
        userId: ctx.session.user.id,
        cycleId: input.cycleId,
      })
    }),

  /**
   * Verify payment status (manual verification)
   */
  verifyPayment: protectedProcedure
    .input(
      z.object({
        cycleId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerCommissionPaymentsService.verifyPayment({
        userId: ctx.session.user.id,
        cycleId: input.cycleId,
      })
    }),

  /**
   * Get all commission payments for the seller
   */
  getMyPayments: protectedProcedure.query(async ({ ctx }) => {
    return sellerCommissionPaymentsService.getMyPayments({
      userId: ctx.session.user.id,
    })
  }),
})
