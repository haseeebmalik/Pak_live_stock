import {
  acceptCounterOfferSchema,
  orderIdSchema,
  placeBidSchema,
  rejectCounterOfferSchema,
  sellerActivitiesPaginationSchema,
  sellerOrdersPaginationSchema,
  withdrawBidSchema,
} from "@package/validations"
import { z } from "zod"

import { createTRPCRouter, protectedProcedure } from "../../trpc"
import { sellerService } from "./service/seller.service"

export const sellerRouter = createTRPCRouter({
  // Dashboard analytics (lifetime totals + next evaluation date)
  getDashboardAnalytics: protectedProcedure.query(async ({ ctx }) => {
    return sellerService.getDashboardAnalytics({ userId: ctx.session.user.id })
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
  getMyBidForOrder: protectedProcedure
    .input(orderIdSchema)
    .query(async ({ ctx, input }) => {
      return sellerService.getMyBidForOrder({
        sellerId: ctx.session.user.id,
        orderId: input.orderId,
      })
    }),
  placeBid: protectedProcedure
    .input(placeBidSchema)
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
    .input(withdrawBidSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.withdrawBid({
        sellerId: ctx.session.user.id,
        bidId: input.bidId,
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
        bidResponseId: input.bidResponseId,
      })
    }),

  // Reject a counter offer from buyer
  rejectCounterOffer: protectedProcedure
    .input(rejectCounterOfferSchema)
    .mutation(async ({ ctx, input }) => {
      return sellerService.rejectCounterOffer({
        sellerId: ctx.session.user.id,
        bidResponseId: input.bidResponseId,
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
})
