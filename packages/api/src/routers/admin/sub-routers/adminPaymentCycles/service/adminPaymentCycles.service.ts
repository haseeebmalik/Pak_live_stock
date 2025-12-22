/*eslint-disable import/order*/
import { TRPCError } from "@trpc/server"
import type {
  GetPaymentCyclesArgs,
  PaginatedPaymentCycles,
} from "./adminPaymentCycles.service.types"
import type { MarkPaymentCycleAsNotifiedInput } from "./adminPaymentCycles.input"
import { adminPaymentCyclesRepository } from "../repository/adminPaymentCycles.repository"

class AdminPaymentCyclesService {
  public async getPaymentCycles(
    args: GetPaymentCyclesArgs
  ): Promise<PaginatedPaymentCycles> {
    const allowedLimits = [10, 20, 30, 40, 50, 100]
    const { limit, page } = args.input

    if (!allowedLimits.includes(limit)) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid limit.",
      })
    }

    if (page < 1) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid page.",
      })
    }

    const [paymentCycles, totalCount] = await Promise.all([
      adminPaymentCyclesRepository.getPaymentCycles(args.input),
      adminPaymentCyclesRepository.getTotalPaymentCyclesCount({
        status: args.input.status,
        sellerId: args.input.sellerId,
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

    return { paymentCycles, pagination, totalCount }
  }

  public async markPaymentCycleAsNotified(
    input: MarkPaymentCycleAsNotifiedInput
  ) {
    try {
      const cycle =
        await adminPaymentCyclesRepository.markPaymentCycleAsNotified(
          input.cycleId
        )

      return cycle
    } catch (error) {
      // Convert repository errors to TRPC errors
      if (error instanceof Error) {
        if (error.message.includes("not found")) {
          throw new TRPCError({
            message: error.message,
            code: "NOT_FOUND",
          })
        }

        if (
          error.message.includes("Status must be ACTIVE") ||
          error.message.includes("Cannot mark payment cycle as notified")
        ) {
          throw new TRPCError({
            message: error.message,
            code: "BAD_REQUEST",
          })
        }
      }

      // Re-throw TRPC errors as-is
      if (error instanceof TRPCError) {
        throw error
      }

      // Handle unknown errors
      throw new TRPCError({
        message: "Failed to mark payment cycle as notified",
        code: "INTERNAL_SERVER_ERROR",
      })
    }
  }
}

export const adminPaymentCyclesService = new AdminPaymentCyclesService()
