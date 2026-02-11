/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { TRPCError } from "@trpc/server"
import type {
  CreateFakeOrderArgs,
  GetOffersForOrderArgs,
  GetOrdersArgs,
} from "./adminOrders.service.types"
import { adminOrdersRepository } from "../repository/adminOrders.repository"

class AdminOrdersService {
  public async getOrders(args: GetOrdersArgs) {
    const allowedLimits = [10, 20, 30, 40, 50, 100]
    const { limit, page } = args.input

    if (!allowedLimits.includes(limit)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid limit." })
    }

    if (page < 1) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid page." })
    }

    const [orders, totalCount] = await Promise.all([
      adminOrdersRepository.getOrders(args.input),
      adminOrdersRepository.getTotalOrdersCount({
        status: args.input.status,
        deliveryProvince: args.input.deliveryProvince,
        dateFrom: args.input.dateFrom,
        dateTo: args.input.dateTo,
      }),
    ])

    const totalPages = Math.max(1, Math.ceil(totalCount / limit))
    const hasMore = page < totalPages

    if (page > totalPages && totalPages !== 0) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid page. You can't go beyond the last page.",
      })
    }

    const pagination = { totalPages, hasMore, currentPage: page, limit }

    return { orders, pagination, totalCount }
  }

  public async createFakeOrder(args: CreateFakeOrderArgs) {
    return adminOrdersRepository.createFakeOrder({
      input: args.input,
      adminUserId: args.adminUserId,
    })
  }

  public async getOffersForOrder(args: GetOffersForOrderArgs) {
    return adminOrdersRepository.getOffersForOrder(args.orderId)
  }

  public async confirmOffer(args: {
    orderId: string
    offerId: string
    adminUserId: string
  }) {
    return adminOrdersRepository.confirmOffer({
      orderId: args.orderId,
      offerId: args.offerId,
      adminUserId: args.adminUserId,
    })
  }

  public async confirmOrder(args: { orderId: string; adminUserId: string }) {
    return adminOrdersRepository.confirmOrder({
      orderId: args.orderId,
      adminUserId: args.adminUserId,
    })
  }

  public async cancelOrder(args: {
    orderId: string
    adminUserId: string
    reasonCategory: string
    additionalContext?: string | null
  }) {
    return adminOrdersRepository.cancelOrderByAdmin({
      orderId: args.orderId,
      adminUserId: args.adminUserId,
      reasonCategory: args.reasonCategory,
      additionalContext: args.additionalContext,
    })
  }
}

export const adminOrdersService = new AdminOrdersService()
