import {
  acceptCounterOfferSchema,
  orderIdSchema,
  placeOfferSchema,
  rejectCounterOfferSchema,
  sellerActivitiesPaginationSchema,
  sellerOrdersPaginationSchema,
  withdrawOfferSchema,
} from "@package/validations"
import { z } from "zod"

import { createTRPCRouter, protectedProcedure } from "../../trpc"
import { sellerService } from "./service/seller.service"

export const sellerRouter = createTRPCRouter({
  // Dashboard analytics (lifetime totals + next evaluation date)
  getDashboardAnalytics: protectedProcedure.query(async ({ ctx }) => {
    return sellerService.getDashboardAnalytics({ userId: ctx.session.user.id })
  }),

  // Get service fee/commission data (separate from analytics for better refresh control)
  getServiceFeeData: protectedProcedure.query(async ({ ctx }) => {
    return sellerService.getServiceFeeData({ userId: ctx.session.user.id })
  }),
  getOrderDetailForNegotiation: protectedProcedure
    .input(orderIdSchema)
    .query(async ({ ctx, input }) => {
      return sellerService.getOrderDetailForNegotiation({
        orderId: input.orderId,
        sellerId: ctx.session.user.id,
      })
    }),
  getOrderDetail: protectedProcedure
    .input(orderIdSchema)
    .query(async ({ ctx, input }) => {
      return sellerService.getOrderDetail({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),
  getMyOfferForOrder: protectedProcedure
    .input(orderIdSchema)
    .query(async ({ ctx, input }) => {
      return sellerService.getMyOfferForOrder({
        sellerId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),
  placeOffer: protectedProcedure
    .input(placeOfferSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.placeOffer({
        sellerId: ctx.session.user.id,
        orderId: input.orderId,
        farmId: input.farmId,
        flockId: input.flockId,
        weightPerBirdKg: input.weightPerBirdKg,
        pricePerUnit: input.pricePerUnit,
        totalAmount: input.totalAmount,
        offersTransport: input.offersTransport,
      })
    }),
  withdrawOffer: protectedProcedure
    .input(withdrawOfferSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.withdrawOffer({
        sellerId: ctx.session.user.id,
        offerId: input.offerId,
      })
    }),
  getOrders: protectedProcedure
    .input(sellerOrdersPaginationSchema)
    .query(async ({ ctx, input }) => {
      return sellerService.getOrders({
        userId: ctx.session.user.id,
        page: input?.page,
        limit: input?.limit,
        orderId: input?.orderId,
        productType: input?.productType,
        dateFilter: input?.dateFilter,
        startDate: input?.startDate,
        endDate: input?.endDate,
        status: input?.status,
      })
    }),
  getActivities: protectedProcedure
    .input(sellerActivitiesPaginationSchema)
    .query(async ({ ctx, input }) => {
      return sellerService.getActivities({
        userId: ctx.session.user.id,
        page: input.page,
        limit: input.limit,
      })
    }),

  // Accept a counter offer from buyer
  acceptCounterOffer: protectedProcedure
    .input(acceptCounterOfferSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.acceptCounterOffer({
        sellerId: ctx.session.user.id,
        offerResponseId: input.offerResponseId,
      })
    }),

  // Reject a counter offer from buyer
  rejectCounterOffer: protectedProcedure
    .input(rejectCounterOfferSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.rejectCounterOffer({
        sellerId: ctx.session.user.id,
        offerResponseId: input.offerResponseId,
      })
    }),

  // Mark order as delivered (for orders with buyer's own vehicle)
  markOrderDelivered: protectedProcedure
    .input(orderIdSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.markOrderDelivered({
        orderId: input.orderId,
        userId: ctx.session.user.id,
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
        isSellerDriver: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerService.createTransportAssignment({
        userId: ctx.session.user.id,
        orderId: input.orderId,
        driverName: input.driverName,
        driverPhone: input.driverPhone,
        vehicleNumber: input.vehicleNumber,
        isSellerDriver: input.isSellerDriver ?? false,
      })
    }),

  // Create transport assignment and start dispatch in a single atomic transaction
  // For seller-offered transport when seller is transporting themselves (own vehicle logic)
  // This combines transport assignment creation, order status update, and activity creation
  // Similar to buyer.createTransportAssignmentAndStartRide but for seller side
  createTransportAssignmentAndStartDispatch: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        driverName: z.string().min(1, "Driver name is required"),
        driverPhone: z.string().min(1, "Driver phone is required"),
        vehicleNumber: z.string().min(1, "Vehicle number is required"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerService.createTransportAssignmentAndStartDispatch({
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
      return sellerService.regenerateTransportCode({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),

  // Start dispatch - Update order status to ORDER_DISPATCHED when seller is transporting themselves
  startDispatch: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return sellerService.startDispatch({
        userId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),

  // Mark seller as arrived at buyer location (when seller is transporting themselves)
  markSellerArrivedAtBuyer: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return sellerService.markSellerArrivedAtBuyer({
        userId: ctx.session.user.id,
        orderId: input.orderId,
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
      return sellerService.getReferralTransactions({
        userId: ctx.session.user.id,
        limit: input.limit,
        startDate: input.startDate,
        endDate: input.endDate,
        cursor: input.cursor,
      })
    }),

  // Get service fee transactions (commission payments)
  getServiceFeeTransactions: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(15).optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        cursor: z.string().optional(), // ISO date string of last transaction from previous page
      })
    )
    .query(async ({ ctx, input }) => {
      return sellerService.getServiceFeeTransactions({
        userId: ctx.session.user.id,
        limit: input.limit,
        startDate: input.startDate,
        endDate: input.endDate,
        cursor: input.cursor,
      })
    }),

  // Initiate service fee payment using PayFast (cycleId is used as BASKET_ID)
  initiateServiceFeePayment: protectedProcedure
    .input(
      z.object({
        locale: z.string().min(2).max(10),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return sellerService.initiateServiceFeePayment({
        userId: ctx.session.user.id,
        locale: input.locale,
      })
    }),
})
