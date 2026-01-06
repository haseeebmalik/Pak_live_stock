/*eslint-disable import/order, @typescript-eslint/no-unnecessary-condition*/
import { db } from "@package/db"
import { CommissionPaymentStatus } from "@package/db"
import { TRPCError } from "@trpc/server"

import { safePayService } from "../../payments/adapters/safepay/service/safepay.service"
import { safePayRepository } from "../../payments/adapters/safepay/repository/safepay.repository"
import { getUserCurrency } from "../../payments/adapters/safepay/utils/currency.utils"

interface CreateCheckoutArgs {
  userId: string
  cycleId: string
}

interface GetPaymentStatusArgs {
  userId: string
  cycleId: string
}

interface VerifyPaymentArgs {
  userId: string
  cycleId: string
}

interface GetMyPaymentsArgs {
  userId: string
}

class SellerCommissionPaymentsService {
  /**
   * Create a SafePay checkout session for paying a commission cycle
   */
  public async createCheckout(args: CreateCheckoutArgs) {
    const { userId, cycleId } = args

    try {
      // Get the payment cycle and verify ownership
      const cycle = await db.commissionPaymentCycle.findUnique({
        where: { id: cycleId },
        include: {
          seller: {
            select: {
              id: true,
              email: true,
              phone: true,
              name: true,
              countryCode: true, // Include country code for currency determination
            },
          },
          payments: {
            select: {
              id: true,
              orderId: true,
              commission: true,
            },
          },
        },
      })

      if (!cycle) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment cycle not found",
        })
      }

      if (cycle.sellerId !== userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You are not authorized to pay for this cycle",
        })
      }

      // Check if cycle is payable
      if (cycle.status !== CommissionPaymentStatus.ACTIVE) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This payment cycle is not active",
        })
      }

      // Check if payment is already completed (prevent duplicate completed payments)
      const existingPayment =
        await safePayRepository.getPaymentByCycleId(cycleId)

      if (existingPayment?.status === CommissionPaymentStatus.COMPLETED) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Payment already completed for this cycle",
        })
      }

      // Note: Any existing PROCESSING/ACTIVE payments will be automatically deleted
      // when we create the new payment record (handled in repository)
      // This keeps the database clean with only one active payment attempt at a time

      // Calculate late fee if overdue
      // Use the same calculation as seller.repository.ts for consistency
      const LATE_FEE_PER_DAY = 20 // Rs 20 per day
      const now = new Date()
      const dueDate = cycle.dueDate
      const daysDiff = Math.floor(
        (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      )
      const daysOverdue = daysDiff < 0 ? Math.abs(daysDiff) : 0
      const lateFee = daysOverdue * LATE_FEE_PER_DAY
      const totalAmount = Number(cycle.payableAmount) + lateFee

      if (totalAmount <= 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid payment amount",
        })
      }

      // Create SafePay checkout session
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      const webhookUrl = `${appUrl}/api/safepay/webhook`

      // Determine currency based on user's country code from database
      // Currently only Pakistan is supported, so this will return PKR
      const currency = getUserCurrency(cycle.seller.countryCode)

      const checkoutResponse = await safePayService.createCheckout({
        orderId: cycle.id, // Use cycle ID as order reference
        amount: totalAmount,
        currency: currency,
        orderReference: cycle.id,
        // Redirect URLs - SafePay will redirect back to dashboard after payment
        // Note: Locale will be handled by the frontend based on user's session
        cancelUrl: `${appUrl}?payment=cancelled`,
        redirectUrl: `${appUrl}?payment=success`,
        webhookUrl,
        customer: {
          email: cycle.seller.email || undefined,
          phone: cycle.seller.phone || undefined,
          name: cycle.seller.name || undefined,
        },
        metadata: {
          cycleId: cycle.id,
          sellerId: cycle.sellerId,
          paymentType: "seller_commission",
        },
      })

      if (!checkoutResponse.success || !checkoutResponse.data) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create checkout session",
        })
      }

      // Save payment record in database
      const payment = await safePayRepository.createSellerCommissionPayment({
        cycleId: cycle.id,
        sellerId: cycle.sellerId,
        baseAmount: Number(cycle.payableAmount),
        lateFee,
        totalAmount,
        daysOverdue,
        safepayTracker: checkoutResponse.data.tracker,
        safepayToken: checkoutResponse.data.token,
        checkoutUrl: checkoutResponse.data.checkout_url,
      })

      return {
        success: true,
        checkoutUrl: checkoutResponse.data.checkout_url,
        tracker: checkoutResponse.data.tracker,
        paymentId: payment.id,
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create checkout session",
        cause: error,
      })
    }
  }

  /**
   * Get payment status for a commission cycle
   */
  public async getPaymentStatus(args: GetPaymentStatusArgs) {
    const { userId, cycleId } = args

    try {
      // Verify cycle ownership
      const cycle = await db.commissionPaymentCycle.findUnique({
        where: { id: cycleId },
        include: {
          seller: {
            select: {
              id: true,
              countryCode: true,
            },
          },
        },
      })

      if (!cycle) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment cycle not found",
        })
      }

      if (cycle.sellerId !== userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You are not authorized to view this payment",
        })
      }

      // Get payment record
      const payment = await safePayRepository.getPaymentByCycleId(cycleId)

      if (!payment) {
        return {
          success: true,
          hasPayment: false,
          status: null,
        }
      }

      // Determine currency based on user's country code from database
      // Currently only Pakistan is supported, so this will return PKR
      const currency = getUserCurrency(cycle.seller.countryCode)

      return {
        success: true,
        hasPayment: true,
        status: payment.status,
        amount: Number(payment.totalAmount),
        currency: currency,
        baseAmount: Number(payment.baseAmount),
        lateFee: Number(payment.lateFee),
        transactionId: payment.transactionId,
        transactionDate: payment.completedAt,
        createdAt: payment.createdAt,
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get payment status",
        cause: error,
      })
    }
  }

  /**
   * Verify payment status (manual verification from SafePay)
   */
  public async verifyPayment(args: VerifyPaymentArgs) {
    const { userId, cycleId } = args

    try {
      // Verify cycle ownership
      const cycle = await db.commissionPaymentCycle.findUnique({
        where: { id: cycleId },
        include: {
          seller: {
            select: {
              id: true,
              countryCode: true, // Include country code for currency determination
            },
          },
        },
      })

      if (!cycle) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment cycle not found",
        })
      }

      if (cycle.sellerId !== userId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You are not authorized to verify this payment",
        })
      }

      // Get payment record
      const payment = await safePayRepository.getPaymentByCycleId(cycleId)

      if (!payment || !payment.safepayTracker) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment not found",
        })
      }

      // Verify with SafePay
      const verificationResult = await safePayService.verifyPaymentStatus(
        payment.safepayTracker
      )

      return {
        success: true,
        status: verificationResult.status,
        payment: {
          status: verificationResult.payment?.status,
          amount: Number(verificationResult.payment?.totalAmount || 0),
          transactionId: verificationResult.payment?.transactionId,
        },
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to verify payment",
        cause: error,
      })
    }
  }

  /**
   * Get all commission payments for the seller
   */
  public async getMyPayments(args: GetMyPaymentsArgs) {
    const { userId } = args

    try {
      // Get user to determine currency preference
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { countryCode: true },
      })

      // Determine currency based on user's country code from database
      // Currently only Pakistan is supported, so this will return PKR
      const currency = getUserCurrency(user?.countryCode)

      const payments = await safePayRepository.getPaymentsBySellerId(userId)

      return {
        success: true,
        payments: payments.map((payment) => ({
          id: payment.id,
          cycleId: payment.cycleId,
          amount: Number(payment.totalAmount),
          baseAmount: Number(payment.baseAmount),
          lateFee: Number(payment.lateFee),
          currency: currency,
          status: payment.status,
          transactionId: payment.transactionId,
          transactionDate: payment.completedAt,
          createdAt: payment.createdAt,
          cycle: payment.cycle,
        })),
      }
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get payments",
        cause: error,
      })
    }
  }
}

export const sellerCommissionPaymentsService =
  new SellerCommissionPaymentsService()
