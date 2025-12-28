/*eslint-disable import/order*/
import { TRPCError } from "@trpc/server"
import type {
  GetReferralEarningsArgs,
  PaginatedReferralEarnings,
} from "./adminReferralEarnings.service.types"
import type { PayReferralEarningsInput } from "./adminReferralEarnings.input"
import { adminReferralEarningsRepository } from "../repository/adminReferralEarnings.repository"

class AdminReferralEarningsService {
  public async getReferralEarnings(
    args: GetReferralEarningsArgs
  ): Promise<PaginatedReferralEarnings> {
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

    const [referralEarnings, totalCount] = await Promise.all([
      adminReferralEarningsRepository.getReferralEarnings(args.input),
      adminReferralEarningsRepository.getTotalReferralEarningsCount({
        status: args.input.status,
        referrerId: args.input.referrerId,
        minPendingAmount: args.input.minPendingAmount,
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

    return { referralEarnings, pagination, totalCount }
  }

  public async payReferralEarnings(input: PayReferralEarningsInput) {
    try {
      // Get pending earnings to verify they exist
      const pendingEarnings =
        await adminReferralEarningsRepository.getPendingEarningsForReferrer(
          input.referrerId
        )

      if (pendingEarnings.length === 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "No pending earnings found for this referrer",
        })
      }

      // Create withdrawal and process all earnings
      const withdrawal =
        await adminReferralEarningsRepository.createWithdrawalAndProcessEarnings(
          input.referrerId,
          input.amount,
          input.paymentMethod,
          input.transactionId,
          input.accountNumber,
          input.accountName,
          input.qrCodeUrl
        )

      return {
        withdrawal,
        earningsProcessed: pendingEarnings.length,
      }
    } catch (error) {
      // Convert repository errors to TRPC errors
      if (error instanceof Error) {
        if (error.message.includes("No pending earnings")) {
          throw new TRPCError({
            message: error.message,
            code: "BAD_REQUEST",
          })
        }

        if (error.message.includes("Amount mismatch")) {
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
        message: "Failed to process referral earnings payment",
        code: "INTERNAL_SERVER_ERROR",
      })
    }
  }

  public async getPendingEarningsForReferrer(referrerId: string) {
    try {
      const pendingEarnings =
        await adminReferralEarningsRepository.getPendingEarningsForReferrer(
          referrerId
        )

      const totalAmount = pendingEarnings.reduce(
        (sum, earning) => sum + earning.amount.toNumber(),
        0
      )

      return {
        earnings: pendingEarnings.map((e) => ({
          id: e.id,
          amount: e.amount.toString(),
        })),
        totalAmount: totalAmount.toString(),
        count: pendingEarnings.length,
      }
    } catch (error) {
      throw new TRPCError({
        message: "Failed to get pending earnings",
        code: "INTERNAL_SERVER_ERROR",
      })
    }
  }
}

export const adminReferralEarningsService = new AdminReferralEarningsService()
