/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { z } from "zod"
import {
  cancelOrderInput,
  createFakeOrderInput,
  ordersPaginationInput,
} from "./service/adminOrders.input"
import { adminOrdersService } from "./service/adminOrders.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminOrdersRouter = createTRPCRouter({
  list: adminProcedure.input(ordersPaginationInput).query(({ input }) => {
    return adminOrdersService.getOrders({ input })
  }),
  createFakeOrder: adminProcedure
    .input(createFakeOrderInput)
    .mutation(({ input, ctx }) => {
      return adminOrdersService.createFakeOrder({
        input,
        adminUserId: ctx.session.user.id,
      })
    }),
  getOffersForOrder: adminProcedure
    .input(z.object({ orderId: z.string() }))
    .query(({ input }) => {
      return adminOrdersService.getOffersForOrder({ orderId: input.orderId })
    }),
  confirmOffer: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
        offerId: z.string(),
      })
    )
    .mutation(({ input, ctx }) => {
      return adminOrdersService.confirmOffer({
        orderId: input.orderId,
        offerId: input.offerId,
        adminUserId: ctx.session.user.id,
      })
    }),
  confirmOrder: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .mutation(({ input, ctx }) => {
      return adminOrdersService.confirmOrder({
        orderId: input.orderId,
        adminUserId: ctx.session.user.id,
      })
    }),
  cancelOrder: adminProcedure
    .input(cancelOrderInput)
    .mutation(({ input, ctx }) => {
      return adminOrdersService.cancelOrder({
        orderId: input.orderId,
        adminUserId: ctx.session.user.id,
        reasonCategory: input.reasonCategory,
        additionalContext: input.additionalContext ?? null,
      })
    }),
})
