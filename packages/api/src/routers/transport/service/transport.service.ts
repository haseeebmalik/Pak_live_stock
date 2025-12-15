/* eslint-disable sort-imports  */
import { db } from "@package/db"
import { setVapidDetails, sendNotification } from "web-push"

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
        data: {
          url: payload.url || "/",
        },
        actions: payload.url
          ? [
              {
                action: "view-detail",
                title: "View Detail",
              },
            ]
          : [],
      })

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
              notificationPayload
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

    // Send push notification to buyer if order was dispatched (non-blocking)
    if (
      "status" in result &&
      result.status === "ORDER_DISPATCHED" &&
      "orderId" in result
    ) {
      // Get order to find buyer ID
      const order = await db.order.findUnique({
        where: { id: result.orderId },
        select: {
          buyerId: true,
        },
      })

      if (order?.buyerId) {
        this.sendPushNotificationToUser(order.buyerId, {
          title: "Order Dispatched",
          body: `Your order has been dispatched and is on the way. Order ID: ${result.orderId}`,
          url: `/client/orders/${result.orderId}`,
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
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
    const result = await transportRepository.markSellerDriverArrivedAtBuyer(
      code,
      deviceFingerprint
    )

    // Send push notification to buyer (non-blocking)
    if (result.orderId) {
      // Get order to find buyer ID
      const order = await db.order.findUnique({
        where: { id: result.orderId },
        select: {
          buyerId: true,
        },
      })

      if (order?.buyerId) {
        this.sendPushNotificationToUser(order.buyerId, {
          title: "Order Arrived",
          body: `Order has arrived at your location. Order ID: ${result.orderId}`,
          url: `/client/orders/${result.orderId}`,
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }
    }

    return result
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
