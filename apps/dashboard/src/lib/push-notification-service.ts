/* eslint-disable sort-imports  */
/**
 * Server-side utility for sending push notifications
 * This can be used from API routes, tRPC procedures, or server actions
 */

import { db } from "@package/db"
import { setVapidDetails, sendNotification } from "web-push"

export interface PushNotificationPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  tag?: string
  url?: string
  requireInteraction?: boolean
  vibrate?: number[]
  actions?: Array<{
    action: string
    title: string
    icon?: string
  }>
  data?: Record<string, unknown>
}

/**
 * Initialize web-push with VAPID keys
 * Call this once at application startup or before sending notifications
 */
export function initializeWebPush() {
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY
  const vapidSubject = process.env.VAPID_SUBJECT || "mailto:admin@example.com"

  if (!vapidPublicKey || !vapidPrivateKey) {
    throw new Error(
      "VAPID keys not configured. Please set NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT environment variables"
    )
  }

  setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)
}

/**
 * Send push notification to a specific user
 */
export async function sendPushNotificationToUser(
  userId: string,
  payload: PushNotificationPayload
): Promise<{ sent: number; failed: number }> {
  // Initialize web-push if not already done
  initializeWebPush()

  // Get user's subscriptions
  const subscriptions = await db.pushSubscription.findMany({
    where: { userId },
  })

  if (subscriptions.length === 0) {
    return { sent: 0, failed: 0 }
  }

  // Prepare notification payload
  const notificationPayload = JSON.stringify({
    ...payload,
    timestamp: Date.now(),
    data: {
      url: payload.url || "/",
      ...payload.data,
    },
  })

  // Send notifications
  const results = await Promise.allSettled(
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
        return { success: true, subscriptionId: subscription.id }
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
        return {
          success: false,
          subscriptionId: subscription.id,
          error: error instanceof Error ? error.message : String(error),
        }
      }
    })
  )

  const sent = results.filter(
    (r) => r.status === "fulfilled" && r.value.success
  ).length
  const failed = results.length - sent

  return { sent, failed }
}

/**
 * Send push notification to multiple users
 */
export async function sendPushNotificationToUsers(
  userIds: string[],
  payload: PushNotificationPayload
): Promise<{ sent: number; failed: number }> {
  const results = await Promise.allSettled(
    userIds.map((userId) => sendPushNotificationToUser(userId, payload))
  )

  const totalSent = results.reduce((sum, result) => {
    if (result.status === "fulfilled") {
      return sum + result.value.sent
    }
    return sum
  }, 0)

  const totalFailed = results.reduce((sum, result) => {
    if (result.status === "fulfilled") {
      return sum + result.value.failed
    }
    return sum
  }, 0)

  return { sent: totalSent, failed: totalFailed }
}

/**
 * Send push notification to all subscribed users
 */
export async function sendPushNotificationToAll(
  payload: PushNotificationPayload
): Promise<{ sent: number; failed: number }> {
  // Initialize web-push if not already done
  initializeWebPush()

  // Get all subscriptions
  const subscriptions = await db.pushSubscription.findMany()

  if (subscriptions.length === 0) {
    return { sent: 0, failed: 0 }
  }

  // Prepare notification payload
  const notificationPayload = JSON.stringify({
    ...payload,
    timestamp: Date.now(),
    data: {
      url: payload.url || "/",
      ...payload.data,
    },
  })

  // Send notifications
  const results = await Promise.allSettled(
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
        return { success: true, subscriptionId: subscription.id }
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
        return {
          success: false,
          subscriptionId: subscription.id,
          error: error instanceof Error ? error.message : String(error),
        }
      }
    })
  )

  const sent = results.filter(
    (r) => r.status === "fulfilled" && r.value.success
  ).length
  const failed = results.length - sent

  return { sent, failed }
}
