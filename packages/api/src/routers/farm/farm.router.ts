import { verifyTurnstileToken } from "@package/auth"
import {
  createFarmSchema,
  editFarmSchema,
  farmStatusSchema,
} from "@package/validations"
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
  getMyFarms: protectedProcedure
    .input(
      z.object({
        productType: z.string().optional(),
      })
    )
    .query(({ input, ctx }) => {
      return farmService.getFarmsByOwner({
        session: ctx.session.user,
        productType: input.productType,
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
      // Narrow input type to include optional capacity adjustment fields
      type EditFarmInputWithCapacity = z.infer<typeof editFarmSchema> & {
        capacityAdjustment?: number
        capacityAdjustmentReason?: string
      }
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

      // Remove Turnstile token and capacity adjustment fields from data before passing to service
      const {
        "cf-turnstile-response": cfTurnstileResponse,
        capacityAdjustment,
        capacityAdjustmentReason,
        ...farmData
      } = input.data as EditFarmInputWithCapacity

      // Explicitly mark the removed Turnstile response as used to satisfy lint rules
      void cfTurnstileResponse

      return farmService.updateFarm({
        farmId: input.farmId,
        input: farmData,
        capacityAdjustment,
        capacityAdjustmentReason,
        session: ctx.session.user,
      })
    }),

  // Update farm status only (for detail page switch)
  updateStatus: protectedProcedure
    .input(
      z.object({
        farmId: z.string(),
        farmStatus: farmStatusSchema,
      })
    )
    .mutation(({ input, ctx }) => {
      return farmService.updateFarmStatus({
        farmId: input.farmId,
        farmStatus: input.farmStatus,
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
})
