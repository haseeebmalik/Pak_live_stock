/* eslint-disable max-lines, sort-imports, @typescript-eslint/no-unnecessary-condition, no-nested-ternary, import/order */
import { CommissionPaymentStatus, PaymentMethod, db } from "@package/db"
import { BUYER_SERVICE_FEE, getUnitFor } from "@package/utils"
import { TRPCError } from "@trpc/server"
import { setVapidDetails, sendNotification } from "web-push"

import type {
  AcceptCounterOfferArgs,
  AcceptCounterOfferResponse,
  GetActivitiesArgs,
  GetActivitiesResponse,
  GetMyOfferForOrderArgs,
  GetMyOfferForOrderResponse,
  GetOrderDetailArgs,
  GetOrderDetailForNegotiationArgs,
  GetOrderDetailForNegotiationResponse,
  GetOrdersArgs,
  GetReferralTransactionsArgs,
  GetReferralTransactionsResponse,
  GetSellerDashboardAnalyticsArgs,
  GetServiceFeeTransactionsArgs,
  GetServiceFeeTransactionsResponse,
  MarkOrderDeliveredArgs,
  MarkOrderDeliveredResponse,
  PlaceOfferArgs,
  PlaceOfferResponse,
  ReferralTransaction,
  RejectCounterOfferArgs,
  RejectCounterOfferResponse,
  SellerDashboardAnalytics,
  SellerOrderDetail,
  SellerRecentOrder,
  ServiceFeeTransaction,
  WithdrawOfferArgs,
  WithdrawOfferResponse,
} from "./seller.service.types"

import {
  getPreferredLocale,
  getPushMessage,
  getPushViewDetailLabel,
} from "../../../locales/push"
import type { PushLocale } from "../../../locales/push"

import { sellerRepository } from "../repository/seller.repository"

class SellerService {
  /**
   * Internal helper to get PayFast access token using the same params
   * as the sample PHP integration (merchantId, securedKey, basketId, amount, currency).
   */
  private async getPayfastAccessToken(args: {
    merchantId: string
    securedKey: string
    basketId: string
    amount: number
    currencyCode?: string
  }): Promise<string> {
    const {
      merchantId,
      securedKey,
      basketId,
      amount,
      currencyCode = "PKR",
    } = args

    // Decide which PayFast token URL to use based on environment

    const tokenUrl = process.env.PAYFAST_ACCESS_TOKEN_URL

    if (!tokenUrl) {
      console.error("[PayFast] PAYFAST_ACCESS_TOKEN_URL_* env vars not set")
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "PayFast access token URL is not configured",
      })
    }

    // Server log: starting token request (no secrets)
    console.log("[PayFast] Requesting ACCESS_TOKEN", {
      merchantId,
      basketId,
      amount,
      currencyCode,
      tokenUrl,
    })

    const body = new URLSearchParams({
      MERCHANT_ID: merchantId,
      SECURED_KEY: securedKey,
      BASKET_ID: basketId,
      TXNAMT: amount.toFixed(0),
      CURRENCY_CODE: currencyCode,
    })

    let response: Response
    try {
      response = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "CURL/Node PayFast Integration",
        },
        body,
      })
    } catch (error) {
      console.error("[PayFast] Network error while fetching ACCESS_TOKEN", {
        basketId,
        amount,
        error,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Network error while contacting PayFast for access token",
      })
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "")
      console.error("[PayFast] ACCESS_TOKEN response not OK", {
        status: response.status,
        statusText: response.statusText,
        basketId,
        amount,
        rawBody: text,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `Failed to get PayFast access token (status ${response.status})`,
      })
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch (error) {
      console.error("[PayFast] Failed to parse ACCESS_TOKEN JSON", {
        basketId,
        amount,
        error,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to parse PayFast access token response",
      })
    }

    const token =
      typeof payload === "object" &&
      payload !== null &&
      "ACCESS_TOKEN" in payload &&
      typeof (payload as { ACCESS_TOKEN?: unknown }).ACCESS_TOKEN === "string"
        ? (payload as { ACCESS_TOKEN: string }).ACCESS_TOKEN
        : null

    if (!token) {
      console.error("[PayFast] ACCESS_TOKEN missing in response payload", {
        basketId,
        amount,
        payload,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "PayFast access token not found in response",
      })
    }

    console.log("[PayFast] ACCESS_TOKEN received successfully", {
      basketId,
      amount,
      token,
    })

    return token
  }

  /**
   * Helper function to send push notification to a user
   * Fails silently to not interrupt the main flow
   */
  private async sendPushNotificationToUser(
    userId: string,
    payload: {
      title: string
      body: string
      url?: string
      icon?: string
      tag?: string // Unique tag to prevent replacing notifications
      priority?: "high" | "normal" | "low" // Notification priority
      locale?: PushLocale // For translating action button
    }
  ): Promise<void> {
    try {
      // Check if VAPID keys are configured
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY
      const vapidSubject =
        process.env.VAPID_SUBJECT || "mailto:admin@example.com"

      if (!vapidPublicKey || !vapidPrivateKey) {
        // VAPID keys not configured, skip push notification
        // console.log("Push notifications not configured - skipping")
        return
      }

      // Initialize web-push
      setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)

      // Get user's subscriptions
      const subscriptions = await db.pushSubscription.findMany({
        where: { userId },
      })

      if (subscriptions.length === 0) {
        // User has no subscriptions, nothing to send
        return
      }

      // Prepare notification payload with action button
      const notificationPayload = JSON.stringify({
        ...payload,
        timestamp: Date.now(),
        tag: payload.tag || `notification-${Date.now()}`, // Unique tag per notification
        data: {
          url: payload.url || "/",
        },
        actions: payload.url
          ? [
              {
                action: "view-detail",
                title: getPushViewDetailLabel(payload.locale ?? "en"),
              },
            ]
          : [],
      })

      // Determine urgency based on priority (web-push supports: "very-low", "low", "normal", "high")
      const urgency =
        payload.priority === "high"
          ? "high"
          : payload.priority === "low"
            ? "low"
            : "normal"

      // Send notifications to all user's devices
      await Promise.allSettled(
        subscriptions.map(async (subscription) => {
          try {
            await sendNotification(
              {
                endpoint: subscription.endpoint,
                keys: {
                  p256dh: subscription.p256dh,
                  auth: subscription.auth,
                },
              },
              notificationPayload,
              {
                urgency, // Set priority: "very-low", "low", "normal", "high"
                TTL: 86400, // Time to live: 24 hours (notifications stored if device offline)
              }
            )
          } catch (error) {
            // If subscription is invalid, remove it
            if (
              error instanceof Error &&
              (error.message.includes("410") ||
                error.message.includes("expired") ||
                error.message.includes("invalid"))
            ) {
              await db.pushSubscription.delete({
                where: { id: subscription.id },
              })
            }
            // Silently fail for individual subscription errors
          }
        })
      )
    } catch (error) {
      // Log error but don't throw - push notification failure shouldn't break offer creation
      // Silently fail - push notification failure shouldn't break offer creation
    }
  }

  /**
   * Initiate service fee (commission) payment for the active commission cycle.
   * Uses PayFast redirection flow with cycleId as the BASKET_ID.
   */
  public async initiateServiceFeePayment(args: {
    userId: string
    locale: string
  }): Promise<{
    action: string
    method: "POST"
    fields: Record<string, string>
  }> {
    const { userId, locale } = args

    const merchantId = process.env.PAYFAST_MERCHANT_ID
    const securedKey = process.env.PAYFAST_SECURED_KEY
    let appUrl = process.env.NEXT_PUBLIC_APP_URL
    if (appUrl && process.env.NEXT_PUBLIC_APP_ENV === "production") {
      const url = new URL(appUrl)
      url.hostname = `app.${url.hostname}`
      appUrl = url.toString()
    }
    const postTransactionUrl = process.env.PAYFAST_POST_TRANSACTION_URL

    if (!merchantId || !securedKey || !appUrl) {
      console.error("[PayFast] Missing PAYFAST env configuration", {
        hasMerchantId: !!merchantId,
        hasSecuredKey: !!securedKey,
        appUrl,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Payment configuration is missing. Please contact support (PAYFAST env).",
      })
    }

    if (!postTransactionUrl) {
      console.error("[PayFast] Missing PAYFAST_POST_TRANSACTION_URL env", {
        hasPostTransactionUrl: !!postTransactionUrl,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Payment configuration is missing. Please contact support (PAYFAST PostTransaction URL).",
      })
    }

    // Check for ACTIVE or PROCESSING cycle
    // PROCESSING cycles can be retried if the previous attempt was abandoned
    const activeCycle = await db.commissionPaymentCycle.findFirst({
      where: {
        sellerId: userId,
        status: {
          in: [
            CommissionPaymentStatus.ACTIVE,
            CommissionPaymentStatus.PROCESSING,
          ],
        },
      },
      include: {
        payments: {
          select: {
            id: true,
            orderId: true,
            order: {
              select: {
                sellerServiceFee: true,
                buyerServiceFee: true,
                noBuyerFee: true,
              },
            },
          },
        },
        commissionPayments: {
          where: {
            status: {
              in: [
                CommissionPaymentStatus.PROCESSING,
                CommissionPaymentStatus.COMPLETED,
              ],
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 5, // Get recent transactions to check for completed ones
        },
      },
    })

    if (!activeCycle) {
      console.warn(
        "[PayFast] initiateServiceFeePayment called without active cycle",
        {
          userId,
        }
      )
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "No active service fee cycle to pay.",
      })
    }

    // CRITICAL: Check if cycle or any transaction is already COMPLETED
    // This prevents double charging if payment completed while user clicked retry
    const completedTransaction = activeCycle.commissionPayments.find(
      (tx) => tx.status === CommissionPaymentStatus.COMPLETED
    )

    if (completedTransaction) {
      console.warn(
        "[PayFast] Payment already completed - preventing double charge",
        {
          userId,
          cycleId: activeCycle.id,
          completedTxId: completedTransaction.id,
          transactionId: completedTransaction.transactionId,
        }
      )
      throw new TRPCError({
        code: "BAD_REQUEST",
        message:
          "This payment has already been completed. Please check your transactions page.",
      })
    }

    // Double-check cycle status (might have changed to COMPLETED)
    const currentCycle = await db.commissionPaymentCycle.findUnique({
      where: { id: activeCycle.id },
      select: { status: true },
    })

    if (
      !currentCycle ||
      currentCycle.status === CommissionPaymentStatus.COMPLETED
    ) {
      console.warn(
        "[PayFast] Cycle is already COMPLETED - preventing double charge",
        {
          userId,
          cycleId: activeCycle.id,
          currentStatus: currentCycle?.status,
        }
      )
      throw new TRPCError({
        code: "BAD_REQUEST",
        message:
          "This payment has already been completed. Please check your transactions page.",
      })
    }

    // If cycle is PROCESSING, allow retry by cancelling existing PROCESSING transaction
    // This allows users to continue/retry their payment if they came back
    if (activeCycle.status === CommissionPaymentStatus.PROCESSING) {
      const existingProcessingTx = activeCycle.commissionPayments.find(
        (tx) => tx.status === CommissionPaymentStatus.PROCESSING
      )

      if (existingProcessingTx) {
        // CRITICAL: Double-check transaction is still PROCESSING before cancelling
        // This prevents cancelling a transaction that just completed
        const currentTx = await db.commissionPaymentTransactions.findUnique({
          where: { id: existingProcessingTx.id },
          select: { status: true, transactionId: true },
        })

        if (
          !currentTx ||
          currentTx.status === CommissionPaymentStatus.COMPLETED
        ) {
          console.warn(
            "[PayFast] Transaction already completed - preventing double charge",
            {
              userId,
              cycleId: activeCycle.id,
              txId: existingProcessingTx.id,
              transactionId: currentTx?.transactionId,
            }
          )
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "This payment has already been completed. Please check your transactions page.",
          })
        }

        // Only cancel if still PROCESSING
        if (currentTx.status === CommissionPaymentStatus.PROCESSING) {
          const now = new Date()
          const txAge = now.getTime() - existingProcessingTx.createdAt.getTime()
          const thirtyMinutes = 30 * 60 * 1000 // 30 minutes in milliseconds

          // Cancel the existing PROCESSING transaction to allow retry
          // This enables users to continue their payment if they came back
          console.log(
            "[PayFast] Cancelling existing PROCESSING transaction to allow payment retry",
            {
              userId,
              cycleId: activeCycle.id,
              oldTxId: existingProcessingTx.id,
              ageMinutes: Math.floor(txAge / (60 * 1000)),
            }
          )

          // Use updateMany with WHERE to ensure it's still PROCESSING (atomic)
          const cancelled = await db.commissionPaymentTransactions.updateMany({
            where: {
              id: existingProcessingTx.id,
              status: CommissionPaymentStatus.PROCESSING, // Only cancel if still PROCESSING
            },
            data: {
              status: CommissionPaymentStatus.FAILED,
              failureReason:
                txAge > thirtyMinutes
                  ? "Payment attempt abandoned - retry initiated"
                  : "Payment retry initiated by user",
            },
          })

          if (cancelled.count === 0) {
            // Transaction was already completed or changed status
            console.warn(
              "[PayFast] Transaction status changed - cannot cancel",
              {
                userId,
                cycleId: activeCycle.id,
                txId: existingProcessingTx.id,
              }
            )
            throw new TRPCError({
              code: "BAD_REQUEST",
              message:
                "Payment status has changed. Please refresh the page and check your transactions.",
            })
          }

          // Reset cycle to ACTIVE to allow new payment attempt
          await db.commissionPaymentCycle.update({
            where: { id: activeCycle.id },
            data: {
              status: CommissionPaymentStatus.ACTIVE,
            },
          })
        }
      } else {
        // Cycle is PROCESSING but no PROCESSING transaction found - reset to ACTIVE
        console.warn(
          "[PayFast] Cycle is PROCESSING but no PROCESSING transaction found, resetting to ACTIVE",
          {
            userId,
            cycleId: activeCycle.id,
          }
        )
        await db.commissionPaymentCycle.update({
          where: { id: activeCycle.id },
          data: {
            status: CommissionPaymentStatus.ACTIVE,
          },
        })
      }
    }

    // Calculate amounts (same logic as getCommissionData)
    const LATE_FEE_PER_DAY = 20
    const now = new Date()
    const dueDate = activeCycle.dueDate
    const daysDiff = Math.floor(
      (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    )
    const daysOverdue = daysDiff < 0 ? Math.abs(daysDiff) : 0
    const lateFee = daysOverdue * LATE_FEE_PER_DAY
    const baseAmount = Number(activeCycle.payableAmount)
    const totalAmount = baseAmount + lateFee

    if (totalAmount <= 0) {
      console.warn("[PayFast] Active cycle has non-positive totalAmount", {
        userId,
        cycleId: activeCycle.id,
        baseAmount,
        lateFee,
        totalAmount,
      })
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Total service fee amount must be greater than 0.",
      })
    }

    const basketId = activeCycle.id

    // Update cycle status to PROCESSING and create payment transaction atomically
    // This prevents multiple payment attempts and ensures data consistency

    try {
      await db.$transaction(async (tx) => {
        // Update cycle status to PROCESSING when payment is initiated
        await tx.commissionPaymentCycle.update({
          where: { id: activeCycle.id },
          data: {
            status: CommissionPaymentStatus.PROCESSING,
          },
        })

        // Create a commission payment transaction in PROCESSING state for this cycle
        const createdTx = await tx.commissionPaymentTransactions.create({
          data: {
            sellerId: userId,
            cycleId: activeCycle.id,
            baseAmount,
            lateFee,
            totalAmount,
            daysOverdue,
            status: CommissionPaymentStatus.PROCESSING,
            paymentMethod: PaymentMethod.PAYFAST,
          },
        })

        console.log("[PayFast] Created commission payment transaction", {
          userId,
          cycleId: activeCycle.id,
          commissionTxId: createdTx.id,
          baseAmount,
          lateFee,
          totalAmount,
        })

        return createdTx
      })
    } catch (error) {
      console.error(
        "[PayFast] Failed to create commission payment transaction",
        {
          userId,
          cycleId: activeCycle.id,
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        }
      )

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Failed to create payment transaction. Please try again or contact support.",
        cause: error,
      })
    }

    const token = await this.getPayfastAccessToken({
      merchantId,
      securedKey,
      basketId,
      amount: totalAmount,
      currencyCode: "PKR",
    })

    // Separate URLs as per PayFast documentation:
    // - CHECKOUT_URL: POST IPN webhook (backend callback for payment processing) - PRIMARY source
    // - SUCCESS_URL: GET redirect after successful payment - processes payment as backup, then redirects to frontend
    // - FAILURE_URL: GET redirect after failed payment - processes payment as backup, then redirects to frontend
    //
    // Flow: PayFast redirects user to SUCCESS_URL/FAILURE_URL (GET with query params)
    //       PayFast also sends POST to CHECKOUT_URL (IPN webhook) asynchronously
    //       Both process payment, but IPN is the reliable source (retries if fails)
    const checkoutUrl = `${appUrl}/api/payfast/service-fee/callback`

    // Point SUCCESS_URL/FAILURE_URL to callback API which processes payment then redirects to frontend
    const successUrl = `${appUrl}/api/payfast/service-fee/callback?redirect=success&locale=${encodeURIComponent(locale)}`
    const failureUrl = `${appUrl}/api/payfast/service-fee/callback?redirect=failure&locale=${encodeURIComponent(locale)}`

    const orderDate = new Date().toISOString().replace("T", " ").slice(0, 19)

    const fields: Record<string, string> = {
      // Core required fields (match PayFast sample)
      CURRENCY_CODE: "PKR",
      MERCHANT_ID: merchantId,
      MERCHANT_NAME: "VitoFarms",
      TOKEN: token,
      BASKET_ID: basketId,
      TXNAMT: totalAmount.toFixed(0),
      ORDER_DATE: orderDate,
      SUCCESS_URL: successUrl,
      FAILURE_URL: failureUrl,
      CHECKOUT_URL: checkoutUrl,
      CUSTOMER_EMAIL_ADDRESS: "",
      CUSTOMER_MOBILE_NO: "",
      SIGNATURE: "SOME-RANDOM-STRING",
      VERSION: "MERCHANT-CART-0.1",
      TXNDESC: "Service fee payment",
      PROCCODE: "00",
      TRAN_TYPE: "ECOMM_PURCHASE",
      STORE_ID: "",
      RECURRING_TXN: "",

      // Optional/cart & user-agent fields to fully match PayFast sample PHP form
      MERCHANT_USERAGENT:
        "Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:47.0) Gecko/20100101 Firefox/47.0",
      "ITEMS[0][SKU]": "SAMPLE-SKU-01",
      "ITEMS[0][NAME]": "An Awesome Dress",
      "ITEMS[0][PRICE]": "150",
      "ITEMS[0][QTY]": "2",
      "ITEMS[1][SKU]": "SAMPLE-SKU-02",
      "ITEMS[1][NAME]": "Ice Cream",
      "ITEMS[1][PRICE]": "45",
      "ITEMS[1][QTY]": "5",
    }

    console.log("[PayFast] Returning PostTransaction payload to frontend", {
      userId,
      locale,
      action: postTransactionUrl,
      basketId,
      totalAmount,
      fields,
    })

    return {
      action: postTransactionUrl,
      method: "POST",
      fields,
    }
  }

  /**
   * Get order detail for seller negotiation/offer placement
   * Returns data formatted for SellerNegotiationContext
   */
  public async getOrderDetailForNegotiation({
    orderId,
    sellerId,
  }: GetOrderDetailForNegotiationArgs): Promise<GetOrderDetailForNegotiationResponse | null> {
    const orderData = await sellerRepository.getOrderDetailForNegotiation(
      orderId,
      sellerId
    )

    if (!orderData) {
      return null
    }

    // Get unit label for the product type
    const unit = getUnitFor(orderData.productType)

    // Base response data
    const response: GetOrderDetailForNegotiationResponse = {
      orderId: orderData.id,
      productType: orderData.productType,
      subtype: orderData.productSubType,
      quantity: orderData.quantity,
      unit: orderData.quantityUnit || unit, // Use order's unit if available, otherwise use default
      buyerName: orderData.buyerName,
      deliveryDate: orderData.deliveryDate.toISOString(),
      deliveryTimeSlot: orderData.deliveryTimeSlot,
      deliveryLocation: orderData.deliveryLocation,
      deliveryProvince: orderData.deliveryProvince,
      deliveryDistrict: orderData.deliveryDistrict,
      deliveryTehsil: orderData.deliveryTehsil,
      weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
      hasOwnVehicle: orderData.hasOwnVehicle,
      orderStatus: orderData.status,
      orderExpiresAt: orderData.expiresAt?.toISOString(),
      sellerFarms: orderData.sellerFarms,
      farmId: orderData.farmId || undefined, // The farmId of the accepted offer (if order is confirmed)
    }

    // Only include egg-specific fields when productType is EGG
    if (orderData.productType === "EGG") {
      response.eggSize = orderData.eggSize
      response.eggCategory = orderData.eggCategory
    }

    // Attach seller's offer if exists
    try {
      const myOffer = await this.getMyOfferForOrder({ sellerId, orderId })
      response.myOffer = myOffer
    } catch {
      // best-effort; leave myOffer undefined/null on error
      response.myOffer = null
    }

    return response
  }

  /**
   * Get seller's offer for a specific order
   * Returns offer data formatted for SellerOfferData type
   */
  public async getMyOfferForOrder({
    sellerId,
    orderId,
  }: GetMyOfferForOrderArgs): Promise<GetMyOfferForOrderResponse | null> {
    const offerData = await sellerRepository.getMyOfferForOrder(
      sellerId,
      orderId
    )

    if (!offerData) {
      return null
    }

    // If there's a counter offer, calculate counter total amount
    // We need to get order quantity to calculate this
    let counterTotalAmount: number | undefined = undefined
    if (offerData.hasCounterOffer && offerData.counterPricePerUnit) {
      const orderData = await sellerRepository.getOrderDetailForNegotiation(
        orderId,
        sellerId
      )
      if (orderData) {
        counterTotalAmount = offerData.counterPricePerUnit * orderData.quantity
      }
    }

    return {
      id: offerData.id,
      orderId: offerData.orderId,
      farmId: offerData.farmId,
      flockId: offerData.flockId ?? null,
      flockName: offerData.flockName ?? null,
      weightPerBirdKg: offerData.weightPerBirdKg ?? null,
      pricePerUnit: offerData.pricePerUnit,
      totalAmount: offerData.totalAmount,
      offersTransport: offerData.offersTransport,
      status: offerData.status,
      offerAttemptNumber: offerData.offerAttemptNumber,
      createdAt: offerData.createdAt,
      expiresAt: offerData.expiresAt,
      hasCounterOffer: offerData.hasCounterOffer,
      counterPricePerUnit: offerData.counterPricePerUnit,
      counterTotalAmount: counterTotalAmount ?? offerData.counterTotalAmount,
      counterTransportOffer: offerData.counterTransportOffer,
      counterOfferCreatedAt: offerData.counterOfferCreatedAt,
      counterOfferExpiresAt: offerData.counterOfferExpiresAt,
      counterOfferAccepted: offerData.counterOfferAccepted,
      offerResponseId: offerData.offerResponseId,
    }
  }

  /**
   * Place a offer on an order
   * Handles business logic validation and error handling
   */
  public async placeOffer(args: PlaceOfferArgs): Promise<PlaceOfferResponse> {
    // Validate input values
    if (args.pricePerUnit <= 0) {
      throw new TRPCError({
        message: "Price per unit must be greater than 0",
        code: "BAD_REQUEST",
      })
    }

    if (args.totalAmount <= 0) {
      throw new TRPCError({
        message: "Total amount must be greater than 0",
        code: "BAD_REQUEST",
      })
    }

    // Check if seller has any overdue commission cycles (skip in dev mode)
    const isProduction = process.env.NEXT_PUBLIC_APP_ENV === "production"
    if (isProduction) {
      const now = new Date()
      const overdueCycle = await db.commissionPaymentCycle.findFirst({
        where: {
          sellerId: args.sellerId,
          status: {
            in: [
              CommissionPaymentStatus.ACTIVE,
              CommissionPaymentStatus.OVERDUE,
            ],
          },
          dueDate: {
            lt: now, // Due date has passed
          },
        },
        select: {
          id: true,
          payableAmount: true,
          dueDate: true,
          status: true,
        },
      })

      if (overdueCycle) {
        // Calculate overdue days using the exact same formula as getCommissionData
        // to ensure consistency with the UI display
        const daysDiff = Math.floor(
          (overdueCycle.dueDate.getTime() - now.getTime()) /
            (1000 * 60 * 60 * 24)
        )
        const daysOverdue = daysDiff < 0 ? Math.abs(daysDiff) : 0
        throw new TRPCError({
          message: `You cannot place bids until you pay your overdue payments. Payment of Rs ${Number(overdueCycle.payableAmount)} is ${daysOverdue} day(s) overdue. Please pay your commission cycle to continue placing bids.`,
          code: "FORBIDDEN",
        })
      }
    }

    try {
      const offer = await sellerRepository.placeOffer({
        orderId: args.orderId,
        farmId: args.farmId,
        sellerId: args.sellerId,
        flockId: args.flockId,
        weightPerBirdKg: args.weightPerBirdKg,
        pricePerUnit: args.pricePerUnit,
        totalAmount: args.totalAmount,
        offersTransport: args.offersTransport,
      })

      // Get order to find buyerId and buyerServiceFee for push notification
      const order = await db.order.findUnique({
        where: { id: args.orderId },
        select: {
          buyerId: true,
          buyerServiceFee: true,
          noBuyerFee: true,
          productType: true,
        },
      })

      // Send push notification to buyer (non-blocking)
      if (order?.buyerId) {
        // Get seller name for notification
        const seller = await db.user.findUnique({
          where: { id: args.sellerId },
          select: { name: true },
        })
        const sellerName = seller?.name || "A seller"

        // Check if buyer has free orders remaining (for pending orders, noBuyerFee isn't set yet)
        const buyer = await db.user.findUnique({
          where: { id: order.buyerId },
          select: { freeOrdersRemaining: true },
        })
        const hasFreeOrders = !!(
          buyer?.freeOrdersRemaining && buyer.freeOrdersRemaining > 0
        )

        // Get buyer service fee - check free orders first (for pending orders), then noBuyerFee (for confirmed orders)
        const buyerServiceFee =
          hasFreeOrders || order.noBuyerFee
            ? 0
            : order.buyerServiceFee
              ? Number(order.buyerServiceFee)
              : BUYER_SERVICE_FEE

        // Calculate total amount including buyer service fee (only if not a free order)
        const totalAmountWithFee = args.totalAmount + buyerServiceFee

        // Get unit label for the product type
        const unit = getUnitFor(order.productType)

        // Format prices for notification
        const formattedPricePerUnit = new Intl.NumberFormat("en-PK", {
          style: "currency",
          currency: "PKR",
          minimumFractionDigits: 0,
        }).format(args.pricePerUnit)

        const formattedTotalAmount = new Intl.NumberFormat("en-PK", {
          style: "currency",
          currency: "PKR",
          minimumFractionDigits: 0,
        }).format(totalAmountWithFee)

        const buyerLocale = await getPreferredLocale(order.buyerId)
        const offerMsg = getPushMessage(buyerLocale, "sellerSentOffer", {
          sellerName,
          formattedPricePerUnit,
          unit,
          formattedTotalAmount,
          orderId: args.orderId,
        })
        this.sendPushNotificationToUser(order.buyerId, {
          ...offerMsg,
          locale: buyerLocale,
          url: `/client/orders/${args.orderId}/negotiate`,
          tag: `offer-${args.orderId}`, // Unique tag per order to prevent replacing
          priority: "high", // High priority for new offers
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }

      return {
        id: offer.id,
        orderId: offer.orderId,
        farmId: offer.farmId,
        flockId: args.flockId ?? null,
        weightPerBirdKg: args.weightPerBirdKg ?? null,
        pricePerUnit: offer.pricePerUnit,
        totalAmount: offer.totalAmount,
        offersTransport: offer.offersTransport,
        status: offer.status,
        offerAttemptNumber: offer.offerAttemptNumber,
        expiresAt: offer.expiresAt.toISOString(),
        createdAt: offer.createdAt.toISOString(),
      }
    } catch (error) {
      // Convert repository errors to TRPC errors
      if (error instanceof Error) {
        // Check for specific error messages and convert to appropriate TRPC errors
        if (error.message.includes("not found")) {
          throw new TRPCError({
            message: error.message,
            code: "NOT_FOUND",
          })
        }

        if (
          error.message.includes("do not own") ||
          error.message.includes("not active") ||
          error.message.includes("Maximum offer attempts") ||
          error.message.includes("already have an active offer") ||
          error.message.includes("You already have an accepted offer") ||
          error.message.includes("Cannot place offer") ||
          error.message.includes("expired") ||
          error.message.includes("Insufficient capacity") ||
          error.message.includes("Order must be in ORDER_PENDING")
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

      // Handle Prisma errors
      if (error && typeof error === "object" && "code" in error) {
        // Prisma error codes: P2002 (unique constraint), P2003 (foreign key), etc.
        const prismaError = error as { code?: string; message?: string }
        if (prismaError.code === "P2002") {
          throw new TRPCError({
            message: "A offer with these details already exists.",
            code: "BAD_REQUEST",
          })
        }
        if (prismaError.code === "P2003") {
          throw new TRPCError({
            message:
              "Invalid reference. Please check your order or farm details.",
            code: "BAD_REQUEST",
          })
        }
        // For other Prisma errors, try to use the message if available
        if (prismaError.message) {
          throw new TRPCError({
            message: prismaError.message,
            code: "BAD_REQUEST",
          })
        }
      }

      // Handle transaction-related errors
      if (error instanceof Error) {
        if (
          error.message.includes("Transaction already closed") ||
          error.message.includes("Transaction API error") ||
          error.message.includes("Could not perform operation")
        ) {
          throw new TRPCError({
            message: "Transaction failed. Please try again in a moment.",
            code: "INTERNAL_SERVER_ERROR",
            cause: error,
          })
        }
      }

      // Unknown errors - include error message if it's an Error instance
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to place offer. Please try again."

      throw new TRPCError({
        message: errorMessage,
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Withdraw a offer by seller
   */
  public async withdrawOffer(
    args: WithdrawOfferArgs
  ): Promise<WithdrawOfferResponse> {
    try {
      const result = await sellerRepository.withdrawOffer({
        sellerId: args.sellerId,
        offerId: args.offerId,
      })

      return {
        id: result.id,
        status: result.status,
        updatedAt: result.updatedAt.toISOString(),
      }
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("does not belong")
        ) {
          throw new TRPCError({ message: error.message, code: "NOT_FOUND" })
        }
        if (
          error.message.includes("Cannot withdraw") ||
          error.message.includes("expired") ||
          error.message.includes("already finalized")
        ) {
          throw new TRPCError({ message: error.message, code: "BAD_REQUEST" })
        }
      }

      if (error instanceof TRPCError) throw error

      throw new TRPCError({
        message: "Failed to withdraw offer. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Seller dashboard analytics (lightweight, on-demand)
   *
   * IMPORTANT: totalEarningsLifetime only includes earnings from order sales
   * (order totalAmount - commission). Referral earnings are calculated separately
   * and returned in referralData, displayed separately in the UI below the analytics card.
   */
  public async getDashboardAnalytics({
    userId,
  }: GetSellerDashboardAnalyticsArgs): Promise<SellerDashboardAnalytics> {
    const createdAt = await sellerRepository.getUserCreatedAt(userId)

    // Fetch all metrics in parallel for better performance
    // Note: totalEarnings excludes referral earnings - those are fetched separately below
    const [
      ordersCompleted,
      totalEarnings,
      lifetimeRating,
      lifetimeReviewCount,
    ] = await Promise.all([
      sellerRepository.getLifetimeCompletedOrdersCount(userId),
      sellerRepository.getLifetimeEarningsForSeller(userId), // Order-based earnings only (excludes referral earnings)
      sellerRepository.getLifetimeAverageRating(userId),
      sellerRepository.getLifetimeReviewCount(userId),
    ])

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { name: true },
    })

    // Fetch referral data and commission data in parallel
    const [referralData, commissionData] = await Promise.all([
      sellerRepository.getReferralData(userId),
      sellerRepository.getCommissionData(userId),
    ])

    return {
      userId,
      sellerSinceIso: createdAt.toISOString(),
      totalOrdersCompleted: ordersCompleted,
      // Order-based earnings only (excludes referral earnings - see referralData below)
      totalEarningsLifetime: Number(totalEarnings),
      userName: user?.name ?? null,
      sellerRating: lifetimeRating,
      sellerReviewCount: lifetimeReviewCount,
      // Referral earnings are separate and displayed below analytics card in UI
      referralData: {
        refKey: referralData.refKey,
        totalReferrals: referralData.totalReferrals,
        lastWithdrawal: referralData.lastWithdrawal
          ? {
              date: referralData.lastWithdrawal.date
                ? referralData.lastWithdrawal.date.toISOString()
                : null,
              amount: referralData.lastWithdrawal.amount,
            }
          : null,
        totalEarned: referralData.totalEarned,
        availableToWithdraw: referralData.availableToWithdraw,
      },
      // Commission/Service fee data
      commissionData: {
        totalPending: commissionData.totalPending,
        activeCycle: commissionData.activeCycle
          ? {
              id: commissionData.activeCycle.id,
              payableAmount: commissionData.activeCycle.payableAmount,
              dueDate: commissionData.activeCycle.dueDate.toISOString(),
              daysRemaining: commissionData.activeCycle.daysRemaining,
              daysOverdue: commissionData.activeCycle.daysOverdue,
              lateFee: commissionData.activeCycle.lateFee,
              totalAmount: commissionData.activeCycle.totalAmount,
              status: commissionData.activeCycle.status,
              ordersCount: commissionData.activeCycle.ordersCount,
              orderIds: commissionData.activeCycle.orderIds,
            }
          : null,
        nextCycleAmount: commissionData.nextCycleAmount,
        totalPaid: commissionData.totalPaid,
      },
    }
  }

  /**
   * Get service fee/commission data separately from analytics
   * This allows for independent caching and more frequent refreshes
   * Useful when service fee data needs to be updated more often (e.g., active cycles with countdown)
   */
  public async getServiceFeeData({ userId }: { userId: string }): Promise<{
    totalPending: number
    activeCycle: {
      id: string
      payableAmount: number
      dueDate: string
      daysRemaining: number
      daysOverdue: number
      lateFee: number
      totalAmount: number
      status: "ACTIVE" | "OVERDUE" | "PROCESSING"
      ordersCount: number
      sellerFee: number
      buyerFee: number
      orderIds: string[]
    } | null
    nextCycleAmount: number
    totalPaid: number
  }> {
    const commissionData = await sellerRepository.getCommissionData(userId)

    return {
      totalPending: commissionData.totalPending,
      activeCycle: commissionData.activeCycle
        ? {
            id: commissionData.activeCycle.id,
            payableAmount: commissionData.activeCycle.payableAmount,
            dueDate: commissionData.activeCycle.dueDate.toISOString(),
            daysRemaining: commissionData.activeCycle.daysRemaining,
            daysOverdue: commissionData.activeCycle.daysOverdue,
            lateFee: commissionData.activeCycle.lateFee,
            totalAmount: commissionData.activeCycle.totalAmount,
            status: commissionData.activeCycle.status,
            ordersCount: commissionData.activeCycle.ordersCount,
            sellerFee: commissionData.activeCycle.sellerFee,
            buyerFee: commissionData.activeCycle.buyerFee,
            orderIds: commissionData.activeCycle.orderIds,
          }
        : null,
      nextCycleAmount: commissionData.nextCycleAmount,
      totalPaid: commissionData.totalPaid,
    }
  }

  /**
   * Get orders for a seller
   * Returns orders where seller has placed a offer, formatted for the frontend
   * Supports pagination when page and limit are provided
   */
  public async getOrders({
    userId,
    page,
    limit,
    orderId,
    productType,
    dateFilter,
    startDate,
    endDate,
    status,
  }: GetOrdersArgs): Promise<{
    orders: SellerRecentOrder[]
    totalCount: number
    currentPage?: number
    totalPages?: number
    hasNextPage?: boolean
    hasPreviousPage?: boolean
  }> {
    const usePagination = page !== undefined && limit !== undefined

    // Get orders data from repository
    const ordersData = await sellerRepository.getOrders({
      sellerId: userId,
      page,
      limit,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    })

    // Get filtered count - this ensures totalCount matches the filtered results
    const totalCount = await sellerRepository.getFilteredOrdersCount({
      sellerId: userId,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    })

    // Transform the data for API response (only fields used in UI list item)
    const orders = ordersData.map((order) => ({
      // Core order information
      id: order.id,
      productType: order.productType,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      buyerServiceFee: order.buyerServiceFee,
      noBuyerFee: order.noBuyerFee,
      status: order.status,
      deliveryDate: order.deliveryDate,
      deliveryTimeSlot: order.deliveryTimeSlot,
      expiresAt: order.expiresAt,
      // Buyer information (only what's displayed)
      buyerName: order.buyerName,
      buyerLocation: order.buyerLocation,
      // Delivery location details
      deliveryTehsil: order.deliveryTehsil,
      deliveryDistrict: order.deliveryDistrict,
      deliveryProvince: order.deliveryProvince,
      // Offer information for UI calculations (seller's own offer only)
      myOfferStatus: order.myOfferStatus,
      offerExpiresAt: order.offerExpiresAt,
      // Transport: same as order detail (buyer providing vs need transport)
      hasOwnVehicle: order.hasOwnVehicle,
    }))

    // Calculate pagination metadata if pagination is used
    if (usePagination && limit) {
      const totalPages = Math.ceil(totalCount / limit)
      const currentPageNum = page || 1
      const hasNextPage = currentPageNum < totalPages
      const hasPreviousPage = currentPageNum > 1

      return {
        orders,
        totalCount,
        currentPage: currentPageNum,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      }
    }

    return {
      orders,
      totalCount,
    }
  }

  /**
   * Get activities for a seller
   * Returns activities for orders where seller has placed offers
   */
  public async getActivities({
    userId,
    page = 1,
    limit = 10,
  }: GetActivitiesArgs): Promise<GetActivitiesResponse> {
    // Get activities data from repository
    const activitiesData = await sellerRepository.getActivities(
      userId,
      page,
      limit
    )

    // Transform the data for API response
    const activities = activitiesData.activities.map((activity) => ({
      id: activity.id,
      orderId: activity.orderId,
      activityType: activity.activityType,
      description: activity.description,
      metadata: activity.metadata,
      createdAt: activity.createdAt.toISOString(),
      performedById: activity.performedById,
      orderProductType: activity.orderProductType,
    }))

    const totalPages = Math.ceil(activitiesData.totalCount / limit)
    const hasNextPage = page < totalPages
    const hasPreviousPage = page > 1

    return {
      activities,
      totalCount: activitiesData.totalCount,
      currentPage: page,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    }
  }

  /**
   * Accept a counter offer from buyer
   */
  public async acceptCounterOffer(
    args: AcceptCounterOfferArgs
  ): Promise<AcceptCounterOfferResponse> {
    try {
      // Get counter offer details before accepting (to get buyerId and order info for notification)
      const offerResponse = await db.offerResponse.findUnique({
        where: { id: args.offerResponseId },
        include: {
          offer: {
            include: {
              order: {
                select: {
                  id: true,
                  buyerId: true,
                  productType: true,
                  buyerServiceFee: true,
                  noBuyerFee: true,
                  quantity: true,
                },
              },
            },
          },
        },
      })

      if (!offerResponse) {
        throw new TRPCError({
          message: "Counter offer not found",
          code: "NOT_FOUND",
        })
      }

      const result = await sellerRepository.acceptCounterOffer({
        sellerId: args.sellerId,
        offerResponseId: args.offerResponseId,
      })

      // Send push notification to buyer (non-blocking)
      if (offerResponse.offer.order.buyerId) {
        // Get seller name for notification
        const seller = await db.user.findUnique({
          where: { id: args.sellerId },
          select: { name: true },
        })
        const sellerName = seller?.name || "The seller"

        // Check if buyer has free orders remaining (for pending orders, noBuyerFee isn't set yet)
        const buyer = await db.user.findUnique({
          where: { id: offerResponse.offer.order.buyerId },
          select: { freeOrdersRemaining: true },
        })
        const hasFreeOrders = !!(
          buyer?.freeOrdersRemaining && buyer.freeOrdersRemaining > 0
        )

        // Get buyer service fee - check free orders first (for pending orders), then noBuyerFee (for confirmed orders)
        const buyerServiceFee =
          hasFreeOrders || offerResponse.offer.order.noBuyerFee
            ? 0
            : offerResponse.offer.order.buyerServiceFee
              ? Number(offerResponse.offer.order.buyerServiceFee)
              : BUYER_SERVICE_FEE

        // Get counter offer price and calculate total
        const counterPricePerUnit = offerResponse.counterPricePerUnit
          ? Number(offerResponse.counterPricePerUnit)
          : 0

        // Parse order quantity
        const qtyMatch = offerResponse.offer.order.quantity.match(/\d+[\d,]*/)
        const orderQuantity = qtyMatch
          ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
          : 1
        const counterTotalAmount = counterPricePerUnit * orderQuantity
        const totalAmountWithFee = counterTotalAmount + buyerServiceFee

        // Get unit label for the product type
        const unit = getUnitFor(offerResponse.offer.order.productType)

        // Format prices for notification
        const formattedPricePerUnit = new Intl.NumberFormat("en-PK", {
          style: "currency",
          currency: "PKR",
          minimumFractionDigits: 0,
        }).format(counterPricePerUnit)

        const formattedTotalAmount = new Intl.NumberFormat("en-PK", {
          style: "currency",
          currency: "PKR",
          minimumFractionDigits: 0,
        }).format(totalAmountWithFee)

        const buyerLocale = await getPreferredLocale(
          offerResponse.offer.order.buyerId
        )
        const acceptedMsg = getPushMessage(
          buyerLocale,
          "sellerAcceptedCounterOffer",
          {
            sellerName,
            formattedPricePerUnit,
            unit,
            formattedTotalAmount,
            orderId: offerResponse.offer.order.id,
          }
        )
        this.sendPushNotificationToUser(offerResponse.offer.order.buyerId, {
          ...acceptedMsg,
          locale: buyerLocale,
          url: `/client/orders/${offerResponse.offer.order.id}`,
          tag: `counter-accepted-${offerResponse.offer.order.id}`, // Unique tag
          priority: "high", // High priority - order accepted
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }

      return result
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("does not belong")
        ) {
          throw new TRPCError({ message: error.message, code: "NOT_FOUND" })
        }
        if (
          error.message.includes("already been") ||
          error.message.includes("no longer pending") ||
          error.message.includes("Invalid")
        ) {
          throw new TRPCError({ message: error.message, code: "BAD_REQUEST" })
        }
      }
      if (error instanceof TRPCError) throw error
      throw new TRPCError({
        message: "Failed to accept counter offer. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Reject a counter offer from buyer
   * Note: No push notification is sent when counter offer is rejected
   */
  public async rejectCounterOffer(
    args: RejectCounterOfferArgs
  ): Promise<RejectCounterOfferResponse> {
    try {
      // Verify counter offer exists before rejecting
      const offerResponse = await db.offerResponse.findUnique({
        where: { id: args.offerResponseId },
        select: { id: true },
      })

      if (!offerResponse) {
        throw new TRPCError({
          message: "Counter offer not found",
          code: "NOT_FOUND",
        })
      }

      const result = await sellerRepository.rejectCounterOffer({
        sellerId: args.sellerId,
        offerResponseId: args.offerResponseId,
      })

      // No push notification sent when counter offer is rejected
      return result
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("does not belong")
        ) {
          throw new TRPCError({ message: error.message, code: "NOT_FOUND" })
        }
        if (
          error.message.includes("already been") ||
          error.message.includes("Unable to reject")
        ) {
          throw new TRPCError({ message: error.message, code: "BAD_REQUEST" })
        }
      }
      if (error instanceof TRPCError) throw error
      throw new TRPCError({
        message: "Failed to reject counter offer. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Get order detail for seller
   * Returns comprehensive order information with conditional fields based on status
   */
  public async getOrderDetail({
    userId,
    orderId,
  }: GetOrderDetailArgs): Promise<SellerOrderDetail | null> {
    // Get order detail data from repository
    const orderData = await sellerRepository.getOrderDetail(userId, orderId)

    if (!orderData) {
      return null
    }

    // Transform the data for API response
    return {
      // Basic order information
      id: orderData.id,
      buyerId: orderData.buyerId,
      farmId: orderData.farmId,
      productType: orderData.productType,
      productSubType: orderData.productSubType,
      quantity: orderData.quantity,
      totalAmount: orderData.totalAmount,
      pricePerUnit: orderData.pricePerUnit,
      buyerServiceFee: orderData.buyerServiceFee,
      status: orderData.status,
      createdAt: orderData.createdAt.toISOString(),
      updatedAt: orderData.updatedAt.toISOString(),
      deliveryDate: orderData.deliveryDate.toISOString().split("T")[0], // Format as YYYY-MM-DD
      deliveryTimeSlot: orderData.deliveryTimeSlot,
      hasOwnVehicle: orderData.hasOwnVehicle,
      expiresAt: orderData.expiresAt?.toISOString(),
      isRecurringOrder: orderData.isRecurringOrder,
      autoConfirm: orderData.autoConfirm,
      autoConfirmAt: orderData.autoConfirmAt?.toISOString(),
      adminNotes: orderData.adminNotes,

      // Product-specific details
      weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
      eggSize: orderData.eggSize,
      eggCategory: orderData.eggCategory,

      // Delivery information
      deliveryLocation: orderData.deliveryLocation,
      deliveryProvince: orderData.deliveryProvince,
      deliveryDistrict: orderData.deliveryDistrict,
      deliveryTehsil: orderData.deliveryTehsil,
      specialRequirements: orderData.specialRequirements,

      // Transport information (conditional - only when dispatched/arrived/delivered)
      driverName: orderData.driverName,
      driverPhone: orderData.driverPhone,
      vehicleNumber: orderData.vehicleNumber,
      // Transport code fields (only when order is confirmed and seller is offering transport)
      driverCode: orderData.driverCode,
      codeGeneratedAt: orderData.codeGeneratedAt?.toISOString(),
      codeExpiresAt: orderData.codeExpiresAt?.toISOString(),
      isCodeVerified: orderData.isCodeVerified,
      isSellerSelfDispatching: orderData.isSellerSelfDispatching ?? false,

      // Buyer information (conditional - only when confirmed or later)
      buyerInfo: orderData.buyerInfo,

      // Order lifecycle
      deliveredAt: orderData.deliveredAt?.toISOString(),
      hasReview: orderData.hasReview,

      // Cancellation information
      cancellationReason: orderData.cancellationReason,
      cancelledBy: orderData.cancelledBy,
      cancelledAtStage: orderData.cancelledAtStage,

      // Offer information
      activeOffersCount: orderData.activeOffersCount,
      myOfferStatus: orderData.myOfferStatus,
      offerExpiresAt: orderData.offerExpiresAt?.toISOString(),
      hasMyOffer: orderData.hasMyOffer,
      hasCounterOffer: orderData.hasCounterOffer,

      // Contract information
      contractId: orderData.contractId,
      contractOrderSeq: orderData.contractOrderSeq,

      // Timeline data
      timeline: {
        placedAt: orderData.timeline.placedAt.toISOString(),
        confirmedAt: orderData.timeline.confirmedAt?.toISOString(),
        dispatchedAt: orderData.timeline.dispatchedAt?.toISOString(),
        buyerOnWayAt: orderData.timeline.buyerOnWayAt?.toISOString(),
        arrivedAt: orderData.timeline.arrivedAt?.toISOString(),
        buyerArrivedAt: orderData.timeline.buyerArrivedAt?.toISOString(),
        deliveredAt: orderData.timeline.deliveredAt?.toISOString(),
        cancelledAt: orderData.timeline.cancelledAt?.toISOString(),
        scheduledFor: orderData.timeline.scheduledFor?.toISOString(),
        scheduledWindow: orderData.timeline.scheduledWindow,
        pendingAt: orderData.timeline.pendingAt?.toISOString(),
      },
    }
  }

  /**
   * Mark order as delivered by seller
   * Used when buyer has own vehicle and has arrived at the farm
   * Returns updated order detail data
   */
  public async markOrderDelivered({
    orderId,
    userId,
  }: MarkOrderDeliveredArgs): Promise<MarkOrderDeliveredResponse> {
    try {
      // Call repository method to mark order as delivered
      const orderData = await sellerRepository.markOrderDelivered(
        orderId,
        userId
      )

      // Send push notification to buyer (non-blocking)
      // This covers both buyer transport (buyer pickup) and seller self-delivery cases
      if (orderData.buyerId) {
        // Get seller name for notification
        const seller = await db.user.findUnique({
          where: { id: userId },
          select: { name: true },
        })
        const sellerName = seller?.name || "The seller"

        // Get unit label for the product type
        const unit = getUnitFor(orderData.productType)

        // Format prices for notification
        const formattedPricePerUnit = orderData.pricePerUnit
          ? new Intl.NumberFormat("en-PK", {
              style: "currency",
              currency: "PKR",
              minimumFractionDigits: 0,
            }).format(orderData.pricePerUnit)
          : "N/A"

        // Get buyer service fee from order table or use constant as fallback
        // For free orders, check if buyerServiceFee is 0 or noBuyerFee is true
        const buyerServiceFee =
          orderData.noBuyerFee ||
          (orderData.buyerServiceFee && Number(orderData.buyerServiceFee) === 0)
            ? 0
            : orderData.buyerServiceFee
              ? Number(orderData.buyerServiceFee)
              : BUYER_SERVICE_FEE

        // Calculate total amount including buyer service fee (only if not a free order)
        const totalAmountWithFee = orderData.totalAmount
          ? Number(orderData.totalAmount) + buyerServiceFee
          : null

        const formattedTotalAmount = totalAmountWithFee
          ? new Intl.NumberFormat("en-PK", {
              style: "currency",
              currency: "PKR",
              minimumFractionDigits: 0,
            }).format(totalAmountWithFee)
          : "N/A"

        const buyerLocale = await getPreferredLocale(orderData.buyerId)
        const deliveredKey = orderData.hasOwnVehicle
          ? "orderReceivedFromSeller"
          : "sellerDeliveredOrder"
        const deliveredMsg = getPushMessage(buyerLocale, deliveredKey, {
          sellerName,
          formattedPricePerUnit,
          unit,
          formattedTotalAmount,
          orderId,
        })
        this.sendPushNotificationToUser(orderData.buyerId, {
          ...deliveredMsg,
          locale: buyerLocale,
          url: `/client/orders/${orderId}`,
          tag: `delivered-${orderId}`, // Unique tag
          priority: "normal", // Normal priority for delivery
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }

      // Transform the data for API response (same as getOrderDetail)
      return {
        // Basic order information
        id: orderData.id,
        buyerId: orderData.buyerId,
        farmId: orderData.farmId,
        productType: orderData.productType,
        productSubType: orderData.productSubType,
        quantity: orderData.quantity,
        totalAmount: orderData.totalAmount,
        pricePerUnit: orderData.pricePerUnit,
        status: orderData.status,
        createdAt: orderData.createdAt.toISOString(),
        updatedAt: orderData.updatedAt.toISOString(),
        deliveryDate: orderData.deliveryDate.toISOString().split("T")[0], // Format as YYYY-MM-DD
        deliveryTimeSlot: orderData.deliveryTimeSlot,
        hasOwnVehicle: orderData.hasOwnVehicle,
        expiresAt: orderData.expiresAt?.toISOString(),
        isRecurringOrder: orderData.isRecurringOrder,
        autoConfirm: orderData.autoConfirm,
        autoConfirmAt: orderData.autoConfirmAt?.toISOString(),
        adminNotes: orderData.adminNotes,

        // Product-specific details
        weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
        eggSize: orderData.eggSize,
        eggCategory: orderData.eggCategory,

        // Delivery information
        deliveryLocation: orderData.deliveryLocation,
        deliveryProvince: orderData.deliveryProvince,
        deliveryDistrict: orderData.deliveryDistrict,
        deliveryTehsil: orderData.deliveryTehsil,
        specialRequirements: orderData.specialRequirements,

        // Transport information (conditional - only when dispatched/arrived/delivered)
        driverName: orderData.driverName,
        driverPhone: orderData.driverPhone,
        vehicleNumber: orderData.vehicleNumber,
        isSellerSelfDispatching: orderData.isSellerSelfDispatching ?? false,

        // Buyer information (conditional - only when confirmed or later)
        buyerInfo: orderData.buyerInfo,

        // Order lifecycle
        deliveredAt: orderData.deliveredAt?.toISOString(),
        hasReview: orderData.hasReview,

        // Cancellation information
        cancellationReason: orderData.cancellationReason,
        cancelledBy: orderData.cancelledBy,
        cancelledAtStage: orderData.cancelledAtStage,

        // Offer information
        activeOffersCount: orderData.activeOffersCount,
        myOfferStatus: orderData.myOfferStatus,
        offerExpiresAt: orderData.offerExpiresAt?.toISOString(),
        hasMyOffer: orderData.hasMyOffer,
        hasCounterOffer: orderData.hasCounterOffer,

        // Contract information
        contractId: orderData.contractId,
        contractOrderSeq: orderData.contractOrderSeq,

        // Timeline data
        timeline: {
          placedAt: orderData.timeline.placedAt.toISOString(),
          confirmedAt: orderData.timeline.confirmedAt?.toISOString(),
          dispatchedAt: orderData.timeline.dispatchedAt?.toISOString(),
          buyerOnWayAt: orderData.timeline.buyerOnWayAt?.toISOString(),
          arrivedAt: orderData.timeline.arrivedAt?.toISOString(),
          buyerArrivedAt: orderData.timeline.buyerArrivedAt?.toISOString(),
          deliveredAt: orderData.timeline.deliveredAt?.toISOString(),
          cancelledAt: orderData.timeline.cancelledAt?.toISOString(),
          scheduledFor: orderData.timeline.scheduledFor?.toISOString(),
          scheduledWindow: orderData.timeline.scheduledWindow,
          pendingAt: orderData.timeline.pendingAt?.toISOString(),
        },
      }
    } catch (error) {
      // Convert repository errors to TRPC errors
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("permission")
        ) {
          throw new TRPCError({
            message: error.message,
            code: "NOT_FOUND",
          })
        }
        if (
          error.message.includes("does not have buyer's own vehicle") ||
          error.message.includes("Cannot mark as delivered")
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
      // Unknown errors - include error message if it's an Error instance
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to mark order as delivered. Please try again."

      throw new TRPCError({
        message: errorMessage,
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  public async createTransportAssignment({
    userId,
    orderId,
    driverName,
    driverPhone,
    vehicleNumber,
    isSellerDriver = false,
  }: {
    userId: string
    orderId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
    isSellerDriver?: boolean
  }) {
    const result = await sellerRepository.createTransportAssignment({
      orderId,
      sellerId: userId,
      driverName,
      driverPhone,
      vehicleNumber,
      isSellerDriver,
    })

    return {
      driverCode: result.driverCode,
      codeGeneratedAt: result.codeGeneratedAt
        ? result.codeGeneratedAt.toISOString()
        : undefined,
      codeExpiresAt: result.codeExpiresAt
        ? result.codeExpiresAt.toISOString()
        : undefined,
    }
  }

  // Create transport assignment and start dispatch in a single atomic transaction
  // For seller-offered transport when seller is transporting themselves (own vehicle logic)
  // This combines transport assignment creation, order status update, and activity creation
  public async createTransportAssignmentAndStartDispatch({
    userId,
    orderId,
    driverName,
    driverPhone,
    vehicleNumber,
  }: {
    userId: string
    orderId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
  }) {
    // Get order with buyer information to find buyer ID for push notification
    const order = await db.order.findUnique({
      where: { id: orderId },
      select: {
        buyerId: true,
      },
    })

    // Call repository method to create transport assignment and start dispatch
    const result =
      await sellerRepository.createTransportAssignmentAndStartDispatch({
        orderId,
        sellerId: userId,
        driverName,
        driverPhone,
        vehicleNumber,
      })

    // Send push notification to buyer (non-blocking)
    if (order?.buyerId) {
      // Get seller name for notification
      const seller = await db.user.findUnique({
        where: { id: userId },
        select: { name: true },
      })
      const sellerName = seller?.name || "The seller"

      // Get order details for price info
      const orderDetails = await db.order.findUnique({
        where: { id: orderId },
        select: {
          productType: true,
          pricePerUnit: true,
          totalAmount: true,
          buyerServiceFee: true,
          noBuyerFee: true,
        },
      })

      if (orderDetails) {
        const unit = getUnitFor(orderDetails.productType)
        const formattedPricePerUnit = orderDetails.pricePerUnit
          ? new Intl.NumberFormat("en-PK", {
              style: "currency",
              currency: "PKR",
              minimumFractionDigits: 0,
            }).format(Number(orderDetails.pricePerUnit.toString()))
          : "N/A"

        // Get buyer service fee from order table or use constant as fallback
        // For free orders (noBuyerFee = true), buyerServiceFee should be 0
        const buyerServiceFee = orderDetails.noBuyerFee
          ? 0
          : orderDetails.buyerServiceFee
            ? Number(orderDetails.buyerServiceFee)
            : BUYER_SERVICE_FEE

        // Calculate total amount including buyer service fee (only if not a free order)
        const totalAmountWithFee = orderDetails.totalAmount
          ? Number(orderDetails.totalAmount) + buyerServiceFee
          : null

        const formattedTotalAmount = totalAmountWithFee
          ? new Intl.NumberFormat("en-PK", {
              style: "currency",
              currency: "PKR",
              minimumFractionDigits: 0,
            }).format(totalAmountWithFee)
          : "N/A"

        const buyerLocale = await getPreferredLocale(order.buyerId)
        const dispatchMsg = getPushMessage(
          buyerLocale,
          "sellerDispatchedOrder",
          {
            sellerName,
            formattedPricePerUnit,
            unit,
            formattedTotalAmount,
            orderId,
          }
        )
        this.sendPushNotificationToUser(order.buyerId, {
          ...dispatchMsg,
          locale: buyerLocale,
          url: `/client/orders/${orderId}`,
          tag: `dispatch-${orderId}`, // Unique tag
          priority: "normal", // Normal priority for dispatch
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }
    }

    return result
  }

  public async regenerateTransportCode({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    const result = await sellerRepository.regenerateTransportCode({
      orderId,
      sellerId: userId,
    })

    return {
      driverCode: result.driverCode,
      codeGeneratedAt: result.codeGeneratedAt.toISOString(),
      codeExpiresAt: result.codeExpiresAt.toISOString(),
    }
  }

  public async startDispatch({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    // Get order with buyer information to find buyer ID for push notification
    const order = await db.order.findUnique({
      where: { id: orderId },
      select: {
        buyerId: true,
      },
    })

    // Call repository method to start dispatch
    const result = await sellerRepository.startDispatch({
      orderId,
      sellerId: userId,
    })

    // Send push notification to buyer (non-blocking)
    if (order?.buyerId) {
      // Get seller name for notification
      const seller = await db.user.findUnique({
        where: { id: userId },
        select: { name: true },
      })
      const sellerName = seller?.name || "The seller"

      // Get order details for price info
      const orderDetails = await db.order.findUnique({
        where: { id: orderId },
        select: {
          productType: true,
          pricePerUnit: true,
          totalAmount: true,
          buyerServiceFee: true,
          noBuyerFee: true,
        },
      })

      if (orderDetails) {
        const unit = getUnitFor(orderDetails.productType)
        const formattedPricePerUnit = orderDetails.pricePerUnit
          ? new Intl.NumberFormat("en-PK", {
              style: "currency",
              currency: "PKR",
              minimumFractionDigits: 0,
            }).format(Number(orderDetails.pricePerUnit.toString()))
          : "N/A"

        // Get buyer service fee from order table or use constant as fallback
        // For free orders (noBuyerFee = true), buyerServiceFee should be 0
        const buyerServiceFee = orderDetails.noBuyerFee
          ? 0
          : orderDetails.buyerServiceFee
            ? Number(orderDetails.buyerServiceFee)
            : BUYER_SERVICE_FEE

        // Calculate total amount including buyer service fee (only if not a free order)
        const totalAmountWithFee = orderDetails.totalAmount
          ? Number(orderDetails.totalAmount) + buyerServiceFee
          : null

        const formattedTotalAmount = totalAmountWithFee
          ? new Intl.NumberFormat("en-PK", {
              style: "currency",
              currency: "PKR",
              minimumFractionDigits: 0,
            }).format(totalAmountWithFee)
          : "N/A"

        const buyerLocale = await getPreferredLocale(order.buyerId)
        const dispatchMsg = getPushMessage(
          buyerLocale,
          "sellerDispatchedOrder",
          {
            sellerName,
            formattedPricePerUnit,
            unit,
            formattedTotalAmount,
            orderId,
          }
        )
        this.sendPushNotificationToUser(order.buyerId, {
          ...dispatchMsg,
          locale: buyerLocale,
          url: `/client/orders/${orderId}`,
          tag: `dispatch-${orderId}`,
          priority: "normal",
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }
    }

    return result
  }

  public async markSellerArrivedAtBuyer({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    return await sellerRepository.markSellerArrivedAtBuyer({
      orderId,
      sellerId: userId,
    })
  }

  public async getReferralTransactions({
    userId,
    limit = 15,
    startDate,
    endDate,
    cursor,
  }: GetReferralTransactionsArgs): Promise<GetReferralTransactionsResponse> {
    // Fetch only completed referral payments using cursor-based pagination
    // Cursor is the date of the last transaction from previous page
    // This allows us to fetch only new records, not re-fetch previous ones
    const data = await sellerRepository.getReferralTransactions({
      referrerId: userId,
      limit,
      startDate,
      endDate,
      cursor, // Pass cursor to filter records before this date
    })

    // Map completed payments to transactions
    const transactions: ReferralTransaction[] = data.payments.map(
      (payment) => ({
        id: payment.id,
        type: "PAYMENT" as const,
        amount: payment.amount,
        date: payment.completedAt.toISOString(),
      })
    )

    // Check if there are more records (if we got exactly the limit, there might be more)
    const hasMore = transactions.length === limit

    // Set next cursor to the date of the last transaction in this page
    const nextCursor =
      transactions.length > 0
        ? transactions[transactions.length - 1]?.date
        : undefined

    return {
      transactions,
      hasMore,
      nextCursor,
    }
  }

  public async getServiceFeeTransactions({
    userId,
    limit = 15,
    startDate,
    endDate,
    cursor,
  }: GetServiceFeeTransactionsArgs): Promise<GetServiceFeeTransactionsResponse> {
    // Fetch transactions using cursor-based pagination
    // Cursor is the date of the last transaction from previous page
    // This allows us to fetch only new records, not re-fetch previous ones
    const data = await sellerRepository.getServiceFeeTransactions({
      sellerId: userId,
      limit,
      startDate,
      endDate,
      cursor, // Pass cursor to filter records before this date
    })

    // Map transactions to the expected format
    const transactions: ServiceFeeTransaction[] = data.transactions.map(
      (transaction) => ({
        id: transaction.id,
        type: "PAYMENT" as const,
        amount: transaction.amount,
        date: transaction.createdAt.toISOString(),
        status: transaction.status,
        cycleId: transaction.cycleId,
        orderIds: transaction.orderIds ?? [],
      })
    )

    // Sort by date (most recent first) - already sorted by repository, but ensure consistency
    transactions.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })

    // Get transactions for current page (first 'limit' records)
    const paginatedTransactions = transactions.slice(0, limit)

    // Check if there are more records
    const hasMore = transactions.length > limit

    // Set next cursor to the date of the last transaction in this page
    const nextCursor =
      paginatedTransactions.length > 0
        ? paginatedTransactions[paginatedTransactions.length - 1]?.date
        : undefined

    return {
      transactions: paginatedTransactions,
      hasMore,
      nextCursor,
    }
  }
}

export const sellerService = new SellerService()
