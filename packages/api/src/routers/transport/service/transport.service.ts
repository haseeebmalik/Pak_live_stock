/* eslint-disable sort-imports, import/order, no-nested-ternary, @typescript-eslint/no-unnecessary-condition  */
import { db, OfferStatus } from "@package/db"
import { BUYER_SERVICE_FEE, getUnitFor } from "@package/utils"
import { setVapidDetails, sendNotification } from "web-push"

import {
  getPreferredLocales,
  getPushMessage,
  getPushViewDetailLabel,
} from "../../../locales/push"
import type { PushLocale } from "../../../locales/push"

import { transportRepository } from "../repository/transport.repository"

class TransportService {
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
      // Log error but don't throw - push notification failure shouldn't break the main flow
      // Silently fail - push notification failure shouldn't break the main flow
    }
  }

  public async verifyCode({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    const result = await transportRepository.verifyTransportCode(
      code,
      deviceFingerprint
    )

    // Send push notifications to both buyer and seller if order was dispatched (non-blocking)
    if (
      "status" in result &&
      result.status === "ORDER_DISPATCHED" &&
      "orderId" in result
    ) {
      // Get order with farm to find buyer ID and seller name
      const order = await db.order.findUnique({
        where: { id: result.orderId },
        include: {
          farm: {
            select: {
              ownerId: true,
              owner: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      })

      // Get sellerId from denormalized field, farm relation, or accepted offer
      let sellerId: string | null = order?.sellerId || null
      let sellerName = order?.sellerName || "The seller"

      if (!sellerId) {
        if (order?.farm?.owner) {
          sellerId = order.farm.ownerId
          sellerName = order.farm.owner.name || "The seller"
        } else if (order?.farmId) {
          // Farm deleted, get seller info from accepted offer
          const acceptedOffer = await db.offer.findFirst({
            where: {
              orderId: order.id,
              farmId: order.farmId,
              status: OfferStatus.OFFER_ACCEPTED,
            },
            include: {
              farm: {
                select: {
                  ownerId: true,
                  owner: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          })
          if (acceptedOffer?.farm?.owner) {
            sellerId = acceptedOffer.farm.ownerId
            sellerName = acceptedOffer.farm.owner.name || "The seller"
          }
        }
      } else {
        // If we have sellerId but sellerName is not set, try to get it from farm relation
        if (!order?.sellerName && order?.farm?.owner?.name) {
          sellerName = order.farm.owner.name
        }
      }

      if (order?.buyerId && sellerId) {
        // Get order details for price info
        const orderDetails = await db.order.findUnique({
          where: { id: result.orderId },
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

          // Get buyer service fee from order or use constant as fallback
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

          // Notify buyer and seller (batch locale lookup)
          const locales = await getPreferredLocales([order.buyerId, sellerId])
          const buyerLocale = locales.get(order.buyerId) ?? "en"
          const sellerLocale = locales.get(sellerId) ?? "en"

          const dispatchBuyerMsg = getPushMessage(
            buyerLocale,
            "dispatchToBuyer",
            {
              sellerName,
              formattedPricePerUnit,
              unit,
              formattedTotalAmount,
              orderId: result.orderId,
            }
          )
          this.sendPushNotificationToUser(order.buyerId, {
            ...dispatchBuyerMsg,
            locale: buyerLocale,
            url: `/client/orders/${result.orderId}`,
            tag: `dispatch-${result.orderId}`, // Unique tag
            priority: "normal", // Normal priority for dispatch
          }).catch(() => {
            // Already handled in the function, but catch here to be safe
          })

          const dispatchSellerMsg = getPushMessage(
            sellerLocale,
            "dispatchToSeller",
            {
              formattedPricePerUnit,
              unit,
              formattedTotalAmount,
              orderId: result.orderId,
            }
          )
          this.sendPushNotificationToUser(sellerId, {
            ...dispatchSellerMsg,
            locale: sellerLocale,
            url: `/seller/orders/${result.orderId}`,
            tag: `dispatch-${result.orderId}`, // Unique tag
            priority: "normal", // Normal priority for dispatch
          }).catch(() => {
            // Already handled in the function, but catch here to be safe
          })
        }
      }
    }

    return result
  }

  public async markSellerDriverArrivedAtBuyer({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    // Repository now handles notifications for both buyer and seller
    return transportRepository.markSellerDriverArrivedAtBuyer(
      code,
      deviceFingerprint
    )
  }

  public async markOrderDeliveredBySellerDriver({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    return transportRepository.markOrderDeliveredBySellerDriver(
      code,
      deviceFingerprint
    )
  }
}

export const transportService = new TransportService()
