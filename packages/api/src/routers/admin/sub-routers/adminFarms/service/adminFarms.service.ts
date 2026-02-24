/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
import { TRPCError } from "@trpc/server"

import type { GetFarmsArgs } from "./adminFarms.service.types"
import { adminFarmsRepository } from "../repository/adminFarms.repository"

class AdminFarmsService {
  public async getFarms(args: GetFarmsArgs) {
    const allowedLimits = [10, 20, 30, 40, 50, 100]
    const { limit, page } = args.input

    if (!allowedLimits.includes(limit)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid limit." })
    }

    if (page < 1) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid page." })
    }

    const [farms, totalCount] = await Promise.all([
      adminFarmsRepository.getFarms(args.input),
      adminFarmsRepository.getTotalFarmsCount({
        search: args.input.search,
        status: args.input.status,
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

    return { farms, pagination, totalCount }
  }
}

export const adminFarmsService = new AdminFarmsService()
