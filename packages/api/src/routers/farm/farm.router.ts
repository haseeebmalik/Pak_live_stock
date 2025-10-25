import { verifyTurnstileToken } from "@package/auth"
import { createFarmSchema, editFarmSchema } from "@package/validations"
import { z } from "zod"

import { farmService } from "./service/farm.service"
import { createTRPCRouter, protectedProcedure } from "../../trpc"

export const farmRouter = createTRPCRouter({
  // Create a new farm
  create: protectedProcedure
    .input(createFarmSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify Turnstile token if present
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

      return farmService.createFarm({
        input,
        session: ctx.session.user,
      })
    }),

  // Get farm by ID
  getById: protectedProcedure
    .input(z.object({ farmId: z.string() }))
    .query(({ input, ctx }) => {
      return farmService.getFarmById({
        farmId: input.farmId,
        session: ctx.session.user,
      })
    }),

  // Get all farms owned by the current user
  getMyFarms: protectedProcedure.query(({ ctx }) => {
    return farmService.getFarmsByOwner({
      session: ctx.session.user,
    })
  }),

  // Update farm
  update: protectedProcedure
    .input(
      z.object({
        farmId: z.string(),
        data: editFarmSchema,
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verify Turnstile token if present
      const turnstileToken = input.data["cf-turnstile-response"]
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

      // Remove Turnstile token from data before passing to service
      // eslint-disable-next-line @typescript-eslint/naming-convention, @typescript-eslint/no-unused-vars
      const { "cf-turnstile-response": _, ...farmData } = input.data

      return farmService.updateFarm({
        farmId: input.farmId,
        input: farmData,
        session: ctx.session.user,
      })
    }),

  // Delete farm
  delete: protectedProcedure
    .input(z.object({ farmId: z.string() }))
    .mutation(({ input, ctx }) => {
      return farmService.deleteFarm({
        farmId: input.farmId,
        session: ctx.session.user,
      })
    }),

  // Get farm statistics
  getStats: protectedProcedure
    .input(z.object({ farmId: z.string() }))
    .query(({ input, ctx }) => {
      return farmService.getFarmStats({
        farmId: input.farmId,
        session: ctx.session.user,
      })
    }),

  // Get comprehensive farm details for detail view
  getDetail: protectedProcedure
    .input(z.object({ farmId: z.string() }))
    .query(({ input, ctx }) => {
      return farmService.getFarmDetail({
        farmId: input.farmId,
        session: ctx.session.user,
      })
    }),

  // Get farm performance metrics with date filtering
  getPerformanceMetrics: protectedProcedure
    .input(
      z.object({
        farmId: z.string(),
        fromDate: z.date().optional(),
        toDate: z.date().optional(),
      })
    )
    .query(({ input, ctx }) => {
      return farmService.getFarmPerformanceMetrics({
        farmId: input.farmId,
        fromDate: input.fromDate,
        toDate: input.toDate,
        session: ctx.session.user,
      })
    }),

  // Get farm capacity data for a specific date
  getCapacityData: protectedProcedure
    .input(
      z.object({
        farmId: z.string(),
        date: z.date().optional(),
      })
    )
    .query(({ input, ctx }) => {
      return farmService.getFarmCapacityData({
        farmId: input.farmId,
        date: input.date,
        session: ctx.session.user,
      })
    }),

  // Get farm capacity update history
  getCapacityHistory: protectedProcedure
    .input(
      z.object({
        farmId: z.string(),
        fromDate: z.date().optional(),
        toDate: z.date().optional(),
      })
    )
    .query(({ input, ctx }) => {
      return farmService.getFarmCapacityHistory({
        farmId: input.farmId,
        fromDate: input.fromDate,
        toDate: input.toDate,
        session: ctx.session.user,
      })
    }),

  // Debug endpoint to check capacity records for a specific farm
  debugCapacityRecords: protectedProcedure
    .input(
      z.object({
        farmId: z.string(),
        targetDate: z.date().optional(),
      })
    )
    .query(({ input, ctx }) => {
      return farmService.debugFarmCapacityRecords({
        farmId: input.farmId,
        targetDate: input.targetDate,
        session: ctx.session.user,
      })
    }),
})
