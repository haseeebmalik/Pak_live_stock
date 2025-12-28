/*eslint-disable import/order*/
import { TRPCError } from "@trpc/server"
import type {
  GetReferralPaymentsArgs,
  PaginatedReferralPayments,
} from "./adminReferralPayments.service.types"
import type { UpdateReferralPaymentStatusInput } from "./adminReferralPayments.input"
import { adminReferralPaymentsRepository } from "../repository/adminReferralPayments.repository"

class AdminReferralPaymentsService {
  public async getReferralPayments(
    args: GetReferralPaymentsArgs
  ): Promise<PaginatedReferralPayments> {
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

    const [referralPayments, totalCount] = await Promise.all([
      adminReferralPaymentsRepository.getReferralPayments(args.input),
      adminReferralPaymentsRepository.getTotalReferralPaymentsCount({
        status: args.input.status,
        referrerId: args.input.referrerId,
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

    return { referralPayments, pagination, totalCount }
  }

  public async updateReferralPaymentStatus(
    input: UpdateReferralPaymentStatusInput
  ) {
    try {
      const withdrawal =
        await adminReferralPaymentsRepository.updateReferralPaymentStatus(
          input.withdrawalId,
          input.status,
          input.transactionId,
          input.failureReason
        )

      return withdrawal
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
          error.message.includes("Invalid status transition") ||
          error.message.includes("Cannot update")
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
        message: "Failed to update referral payment status",
        code: "INTERNAL_SERVER_ERROR",
      })
    }
  }
}

export const adminReferralPaymentsService = new AdminReferralPaymentsService()
