/*eslint-disable import/order, @typescript-eslint/no-unnecessary-condition, sort-imports, max-params */
import { db, type Prisma } from "@package/db"
import type { ReferralEarningsPaginationInput } from "../service/adminReferralEarnings.input"
import type { ReferralEarningListItem } from "../service/adminReferralEarnings.service.types"
import {
  ReferralEarningStatus,
  type PaymentMethod,
  PaymentStatus,
  ReferralWithdrawalStatus,
} from "@package/db"

class AdminReferralEarningsRepository {
  public async getReferralEarnings(data: ReferralEarningsPaginationInput) {
    const { page, limit, status, referrerId, minPendingAmount } = data
    const skip = (page - 1) * limit

    const whereClause: Prisma.ReferralEarningWhereInput = {
      // CRITICAL: Only show earnings for orders whose commission is paid
      // This ensures admin only sees referral earnings that are eligible for payment
      order: {
        payments: {
          some: {
            status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
          },
        },
      },
    }

    if (status) {
      whereClause.status = status
    }

    if (referrerId) {
      whereClause.referrerId = referrerId
    }

    // If minPendingAmount is provided, filter to only show earnings from referrers
    // whose total pending earnings >= minPendingAmount
    // Only count earnings for orders whose commission is paid (Payment status = PAID)
    if (minPendingAmount !== undefined && minPendingAmount > 0) {
      // First, get all pending earnings grouped by referrerId
      // Only include earnings for orders whose commission is paid
      const pendingEarningsByReferrer = await db.referralEarning.groupBy({
        by: ["referrerId"],
        where: {
          status: ReferralEarningStatus.EARNED,
          withdrawalId: null, // Only pending earnings
          order: {
            payments: {
              some: {
                status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
              },
            },
          },
        },
        _sum: {
          amount: true,
        },
      })

      // Filter to only referrers whose total pending >= minPendingAmount
      const referrerIds = pendingEarningsByReferrer
        .filter((r) => {
          const total = r._sum.amount?.toNumber() ?? 0
          return total >= minPendingAmount
        })
        .map((r) => r.referrerId)

      // If no referrers meet the threshold, return empty results
      if (referrerIds.length === 0) {
        return []
      }

      // Filter earnings to only show those from referrers meeting the threshold
      whereClause.referrerId = {
        in: referrerIds,
      }
    }

    const earnings = await db.referralEarning.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        earnedAt: "desc",
      },
      select: {
        id: true,
        referrerId: true,
        referralId: true,
        orderId: true,
        referralType: true,
        amount: true,
        status: true,
        earnedAt: true,
        processedAt: true,
        createdAt: true,
        withdrawalId: true,
        referrer: {
          select: {
            name: true,
            phone: true,
            countryCode: true,
          },
        },
        order: {
          select: {
            id: true,
            productType: true,
            quantity: true,
            totalAmount: true,
          },
        },
      },
    })

    return earnings.map(
      (earning): ReferralEarningListItem => ({
        id: earning.id,
        referrerId: earning.referrerId,
        referralId: earning.referralId,
        orderId: earning.orderId,
        referralType: earning.referralType,
        amount: earning.amount.toString(),
        status: earning.status,
        earnedAt: earning.earnedAt,
        processedAt: earning.processedAt,
        createdAt: earning.createdAt,
        withdrawalId: earning.withdrawalId,
        referrerName: earning.referrer.name,
        referrerPhone: earning.referrer.phone,
        referrerCountryCode: earning.referrer.countryCode,
        orderProductType: earning.order.productType,
        orderQuantity: earning.order.quantity,
        orderTotalAmount: earning.order.totalAmount?.toString() ?? null,
      })
    )
  }

  public async getTotalReferralEarningsCount(
    data: Pick<
      ReferralEarningsPaginationInput,
      "status" | "referrerId" | "minPendingAmount"
    >
  ) {
    const { status, referrerId, minPendingAmount } = data

    const whereClause: Prisma.ReferralEarningWhereInput = {
      // CRITICAL: Only count earnings for orders whose commission is paid
      // This ensures admin only counts referral earnings that are eligible for payment
      order: {
        payments: {
          some: {
            status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
          },
        },
      },
    }

    if (status) {
      whereClause.status = status
    }

    if (referrerId) {
      whereClause.referrerId = referrerId
    }

    // If minPendingAmount is provided, filter to only show earnings from referrers
    // whose total pending earnings >= minPendingAmount
    // Only count earnings for orders whose commission is paid (Payment status = PAID)
    if (minPendingAmount !== undefined && minPendingAmount > 0) {
      // First, get all pending earnings grouped by referrerId
      // Only include earnings for orders whose commission is paid
      const pendingEarningsByReferrer = await db.referralEarning.groupBy({
        by: ["referrerId"],
        where: {
          status: ReferralEarningStatus.EARNED,
          withdrawalId: null, // Only pending earnings
          order: {
            payments: {
              some: {
                status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
              },
            },
          },
        },
        _sum: {
          amount: true,
        },
      })

      // Filter to only referrers whose total pending >= minPendingAmount
      const referrerIds = pendingEarningsByReferrer
        .filter((r) => {
          const total = r._sum.amount?.toNumber() ?? 0
          return total >= minPendingAmount
        })
        .map((r) => r.referrerId)

      // If no referrers meet the threshold, return 0
      if (referrerIds.length === 0) {
        return 0
      }

      // Filter earnings to only show those from referrers meeting the threshold
      whereClause.referrerId = {
        in: referrerIds,
      }
    }

    return await db.referralEarning.count({
      where: whereClause,
    })
  }

  /**
   * Get all pending (EARNED) earnings for a referrer that are not yet in a withdrawal
   * Only includes earnings for orders whose commission is paid (Payment status = PAID)
   */
  public async getPendingEarningsForReferrer(referrerId: string) {
    return await db.referralEarning.findMany({
      where: {
        referrerId,
        status: ReferralEarningStatus.EARNED,
        withdrawalId: null, // Not yet included in any withdrawal
        order: {
          payments: {
            some: {
              status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
            },
          },
        },
      },
      orderBy: {
        earnedAt: "asc", // Oldest first
      },
      select: {
        id: true,
        amount: true,
      },
    })
  }

  /**
   * Create a withdrawal and process all pending earnings for a referrer
   * This is an atomic operation that:
   * 1. Creates a ReferralWithdrawal record with COMPLETED status
   * 2. Updates all pending earnings to link them to the withdrawal
   * 3. Updates earnings status to PROCESSED
   * 4. Sets processedAt and completedAt timestamps
   *
   * CRITICAL: Only processes earnings for orders whose commission is paid (Payment status = PAID)
   * This ensures we only pay referrals when the seller has paid their commission.
   * The validation recalculates the total to ensure consistency with the UI amount.
   */
  public async createWithdrawalAndProcessEarnings(
    referrerId: string,
    amount: number,
    paymentMethod: string,
    transactionId: string,
    accountNumber?: string,
    accountName?: string,
    qrCodeUrl?: string
  ) {
    // Use a transaction to ensure atomicity
    return await db.$transaction(async (tx) => {
      // Get all pending earnings
      // Only include earnings for orders whose commission is paid (Payment status = PAID)
      const pendingEarnings = await tx.referralEarning.findMany({
        where: {
          referrerId,
          status: ReferralEarningStatus.EARNED,
          withdrawalId: null,
          order: {
            payments: {
              some: {
                status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
              },
            },
          },
        },
        select: {
          id: true,
        },
      })

      if (pendingEarnings.length === 0) {
        throw new Error("No pending earnings found for this referrer")
      }

      // Verify the amount matches the sum of pending earnings
      // Only count earnings for orders whose commission is paid (Payment status = PAID)
      const totalPendingAmount = await tx.referralEarning.aggregate({
        where: {
          referrerId,
          status: ReferralEarningStatus.EARNED,
          withdrawalId: null,
          order: {
            payments: {
              some: {
                status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
              },
            },
          },
        },
        _sum: {
          amount: true,
        },
      })

      const calculatedTotal = totalPendingAmount._sum.amount?.toNumber() ?? 0

      // Validate that the provided amount matches the calculated total
      // This ensures consistency: we only pay referrals for orders whose commission is paid
      // The calculated total is the source of truth based on current database state
      if (Math.abs(calculatedTotal - amount) > 0.01) {
        // Allow small floating point differences
        throw new Error(
          `Amount mismatch: provided ${amount}, calculated ${calculatedTotal}. Please refresh and try again.`
        )
      }

      // Use calculatedTotal as the source of truth (should match amount after validation)
      // This ensures we're using the exact amount from the database query
      const finalAmount = calculatedTotal

      // Create the withdrawal with COMPLETED status since admin is manually processing
      const now = new Date()
      const withdrawal = await tx.referralWithdrawal.create({
        data: {
          referrerId,
          amount: finalAmount,
          paymentMethod: paymentMethod as PaymentMethod,
          accountNumber: accountNumber || null,
          accountName: accountName || null,
          qrCodeUrl: qrCodeUrl || null,
          transactionId,
          status: ReferralWithdrawalStatus.COMPLETED,
          processedAt: now, // Set processedAt when creating as COMPLETED
          completedAt: now, // Set completedAt when creating as COMPLETED
        },
        select: {
          id: true,
          amount: true,
          status: true,
          createdAt: true,
          processedAt: true,
          completedAt: true,
          transactionId: true,
        },
      })

      // Update all pending earnings to link them to the withdrawal and mark as PROCESSED
      // Only update earnings for orders whose commission is paid (Payment status = PAID)
      await tx.referralEarning.updateMany({
        where: {
          referrerId,
          status: ReferralEarningStatus.EARNED,
          withdrawalId: null,
          order: {
            payments: {
              some: {
                status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
              },
            },
          },
        },
        data: {
          withdrawalId: withdrawal.id,
          status: ReferralEarningStatus.PROCESSED,
          processedAt: new Date(),
        },
      })

      return withdrawal
    })
  }
}

export const adminReferralEarningsRepository =
  new AdminReferralEarningsRepository()
