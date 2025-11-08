import { z } from "zod"

import { createTRPCRouter, protectedProcedure } from "../../trpc"
import { sellerService } from "./service/seller.service"

export const sellerRouter = createTRPCRouter({
  // Dashboard analytics (lifetime totals + next evaluation date)
  getDashboardAnalytics: protectedProcedure.query(async ({ ctx }) => {
    return sellerService.getDashboardAnalytics({ userId: ctx.session.user.id })
  }),
  getOrderDetailForNegotiation: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return sellerService.getOrderDetailForNegotiation({
        orderId: input.orderId,
        sellerId: ctx.session.user.id,
      })
    }),
  getMyBidForOrder: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return sellerService.getMyBidForOrder({
        sellerId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),
  placeBid: protectedProcedure
    .input(
      z.object({
        orderId: z.string().min(1, "Order ID is required"),
        farmId: z.string().min(1, "Farm ID is required"),
        pricePerUnit: z
          .number()
          .positive("Price per unit must be greater than 0")
          .refine(
            (val) => !isNaN(val) && isFinite(val),
            "Price per unit must be a valid number"
          ),
        totalAmount: z
          .number()
          .positive("Total amount must be greater than 0")
          .refine(
            (val) => !isNaN(val) && isFinite(val),
            "Total amount must be a valid number"
          ),
        offersTransport: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerService.placeBid({
        sellerId: ctx.session.user.id,
        orderId: input.orderId,
        farmId: input.farmId,
        pricePerUnit: input.pricePerUnit,
        totalAmount: input.totalAmount,
        offersTransport: input.offersTransport,
      })
    }),
  withdrawBid: protectedProcedure
    .input(
      z.object({
        bidId: z.string().min(1, "Bid ID is required"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerService.withdrawBid({
        sellerId: ctx.session.user.id,
        bidId: input.bidId,
      })
    }),
  getRecentOrders: protectedProcedure.query(async ({ ctx }) => {
    return sellerService.getRecentOrders({
      userId: ctx.session.user.id,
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
      return sellerService.getActivities({
        userId: ctx.session.user.id,
        page: input.page,
        limit: input.limit,
      })
    }),
})
