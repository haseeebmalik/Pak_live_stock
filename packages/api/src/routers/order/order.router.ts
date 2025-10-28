import { verifyTurnstileToken } from "@package/auth"
import { cancelOrderSchema, orderSchema } from "@package/validations"

import { orderService } from "./service/order.service"
import { createTRPCRouter, protectedProcedure } from "../../trpc"

export const orderRouter = createTRPCRouter({
  createOrder: protectedProcedure
    .input(orderSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify Turnstile token if provided
      const turnstileToken = input["cf-turnstile-response"]
      if (turnstileToken) {
        const verification = await verifyTurnstileToken({
          token: turnstileToken,
        })
        if (!verification.success) {
          // Log Turnstile verification failure for debugging
          console.error("Turnstile verification failed in order creation:", {
            errorCodes: verification["error-codes"],
            errorMessage: verification.errorMessage,
            skipped: verification.skipped,
            bypassed: verification.bypassed,
          })

          throw new Error(
            verification.errorMessage ||
              "Verification failed. Please try again."
          )
        }
      }

      return orderService.createOrder({
        input,
        session: ctx.session.user,
      })
    }),
  cancelOrder: protectedProcedure
    .input(cancelOrderSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify Turnstile token if provided
      const turnstileToken = input["cf-turnstile-response"]
      if (turnstileToken) {
        const verification = await verifyTurnstileToken({
          token: turnstileToken,
        })
        if (!verification.success) {
          console.error("Turnstile verification failed in order cancel:", {
            errorCodes: verification["error-codes"],
            errorMessage: verification.errorMessage,
            skipped: verification.skipped,
            bypassed: verification.bypassed,
          })
          throw new Error(
            verification.errorMessage ||
              "Verification failed. Please try again."
          )
        }
      }

      return orderService.cancelOrder({
        input,
        session: ctx.session.user,
      })
    }),
})
