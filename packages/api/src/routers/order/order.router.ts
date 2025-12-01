import { verifyTurnstileToken } from "@package/auth"
import {
  cancelOrderSchema,
  createReportSchema,
  orderSchema,
} from "@package/validations"

import type { ReportCategory, ReportType } from "@package/db"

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
  createReport: protectedProcedure
    .input(createReportSchema)
    .mutation(async ({ ctx, input }) => {
      // Verify Turnstile token (required)
      const turnstileToken = input["cf-turnstile-response"]
      const verification = await verifyTurnstileToken({
        token: turnstileToken,
      })
      if (!verification.success) {
        throw new Error(
          verification.errorMessage || "Verification failed. Please try again."
        )
      }

      return orderService.createReport({
        userId: ctx.session.user.id,
        orderId: input.orderId,
        reportType: input.reportType as ReportType,
        category: input.category as ReportCategory,
        reason: input.reason,
        additionalInfo: input.additionalInfo,
      })
    }),
})
