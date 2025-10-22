import { verifyTurnstileToken } from "@package/auth"
import { orderSchema } from "@package/validations"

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
          throw new Error("Verification failed. Please try again.")
        }
      }

      return orderService.createOrder({
        input,
        session: ctx.session.user,
      })
    }),
})
