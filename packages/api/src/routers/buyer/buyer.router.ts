import { createReviewSchema } from "@package/validations"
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
    return buyerService.getOrders({
      userId: ctx.session.user.id,
      // No pagination - returns top 6 recent orders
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
  getAllOrders: protectedProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(10),
        status: z.string().optional(),
        orderId: z.string().optional(),
        productType: z.string().optional(),
        dateFilter: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getOrders({
        userId: ctx.session.user.id,
        page: input.page,
        limit: input.limit,
        status: input.status,
        orderId: input.orderId,
        productType: input.productType,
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

  // Aggregated negotiation data (order + active offers)
  getNegotiationData: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getNegotiationData({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),

  // Post a counter-offer for a offer
  sendCounterOffer: protectedProcedure
    .input(
      z.object({
        offerId: z.string(),
        counterPricePerUnit: z
          .number()
          .positive("Counter price must be greater than 0"),
        counterTransportOffer: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return buyerService.sendCounterOffer({
        userId: ctx.session.user.id,
        offerId: input.offerId,
        counterPricePerUnit: input.counterPricePerUnit,
        counterTransportOffer: input.counterTransportOffer,
      })
    }),

  // Accept a offer
  acceptOffer: protectedProcedure
    .input(z.object({ offerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return buyerService.acceptOffer({
        userId: ctx.session.user.id,
        offerId: input.offerId,
      })
    }),

  // Reject a offer
  rejectOffer: protectedProcedure
    .input(z.object({ offerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return buyerService.rejectOffer({
        userId: ctx.session.user.id,
        offerId: input.offerId,
      })
    }),

  // Create transport assignment with driver details and generate code
  createTransportAssignment: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        driverName: z.string().min(1, "Driver name is required"),
        driverPhone: z.string().min(1, "Driver phone is required"),
        vehicleNumber: z.string().min(1, "Vehicle number is required"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return buyerService.createTransportAssignment({
        userId: ctx.session.user.id,
        orderId: input.orderId,
        driverName: input.driverName,
        driverPhone: input.driverPhone,
        vehicleNumber: input.vehicleNumber,
      })
    }),

  // Regenerate transport code if expired and not verified
  regenerateTransportCode: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return buyerService.regenerateTransportCode({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),

  // Start ride - Update order status to BUYER_ON_WAY when buyer is transporting themselves
  startRide: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return buyerService.startRide({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),

  // Mark buyer as arrived at farm (for buyer transporting themselves)
  markBuyerArrivedAtFarm: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return buyerService.markBuyerArrivedAtFarm({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),

  // Create a review for a delivered order
  createReview: protectedProcedure
    .input(createReviewSchema)
    .mutation(async ({ ctx, input }) => {
      return buyerService.createReview({
        userId: ctx.session.user.id,
        orderId: input.orderId,
        rating: input.rating,
        comment: input.comment,
      })
    }),

  // Get referral transactions (earnings and withdrawals)
  getReferralTransactions: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(15).optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        cursor: z.string().optional(), // ISO date string of last transaction from previous page
      })
    )
    .query(async ({ ctx, input }) => {
      return buyerService.getReferralTransactions({
        userId: ctx.session.user.id,
        limit: input.limit,
        startDate: input.startDate,
        endDate: input.endDate,
        cursor: input.cursor,
      })
    }),
})
