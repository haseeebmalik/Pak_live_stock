import { z } from "zod"

import { createTRPCRouter, protectedProcedure } from "../../trpc"
import { buyerService } from "./service/buyer.service"

export const buyerRouter = createTRPCRouter({
  getAnalytics: protectedProcedure.query(async ({ ctx }) => {
    return buyerService.getBuyerAnalytics({
      userId: ctx.session.user.id,
    })
  }),
  getRecentOrders: protectedProcedure.query(async ({ ctx }) => {
    return buyerService.getRecentOrders({
      userId: ctx.session.user.id,
    })
  }),
  getOrderDetail: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getOrderDetail({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),
  getOrderTimeline: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getOrderTimeline({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),
  getAllOrders: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(10),
        status: z.string().optional(),
        search: z.string().optional(),
        farmFilter: z.string().optional(),
        dateFilter: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getAllOrders({
        userId: ctx.session.user.id,
        page: input.page,
        limit: input.limit,
        status: input.status,
        search: input.search,
        farmFilter: input.farmFilter,
        dateFilter: input.dateFilter,
        startDate: input.startDate,
        endDate: input.endDate,
      })
    }),
  getActivities: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getActivities({
        userId: ctx.session.user.id,
        page: input.page,
        limit: input.limit,
      })
    }),
})
