/* eslint-disable @typescript-eslint/no-unnecessary-condition  */
"use client"

import * as React from "react"
import { useCallback, useEffect, useState } from "react"

import {
  getNotificationPermission,
  getPushSubscription,
  isPushNotificationSupported,
  registerServiceWorker,
  subscribeToPushNotifications,
  subscriptionToJSON,
  unsubscribeFromPushNotifications,
} from "@/lib/push-notifications"

export interface UsePushNotificationsReturn {
  isSupported: boolean
  permission: NotificationPermission | null
  isSubscribed: boolean
  isLoading: boolean
  error: string | null
  subscribe: () => Promise<void>
  unsubscribe: () => Promise<void>
  checkSubscription: () => Promise<void>
}

/**
 * React hook for managing web push notifications
 *
 * @example
 * ```tsx
 * const { isSupported, permission, isSubscribed, subscribe, unsubscribe } = usePushNotifications()
 *
 * if (!isSupported) {
 *   return <div>Push notifications are not supported</div>
 * }
 *
 * return (
 *   <button onClick={isSubscribed ? unsubscribe : subscribe}>
 *     {isSubscribed ? 'Disable' : 'Enable'} Notifications
 *   </button>
 * )
 * ```
 */
export function usePushNotifications(): UsePushNotificationsReturn {
  const [isSupported, setIsSupported] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission | null>(
    null
  )
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get VAPID public key from environment
  const getVapidPublicKey = useCallback(() => {
    const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!key) {
      throw new Error(
        "VAPID public key not configured. Please set NEXT_PUBLIC_VAPID_PUBLIC_KEY environment variable"
      )
    }
    return key
  }, [])

  // Track if we're already syncing to prevent loops
  const isSyncingRef = React.useRef(false)

  // Sync subscription between browser and database
  const syncSubscription = useCallback(
    async (browserSubscription: PushSubscription | null) => {
      if (isSyncingRef.current) return // Prevent infinite loops
      isSyncingRef.current = true

      try {
        if (!browserSubscription) {
          // No browser subscription - nothing to sync
          isSyncingRef.current = false
          return
        }

        const subscriptionData = subscriptionToJSON(browserSubscription)

        // Check if this device's subscription exists in database
        const response = await fetch("/api/push/check-device", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            endpoint: subscriptionData.endpoint,
          }),
        })

        if (!response.ok) {
          // API error - skip sync, but don't fail
          isSyncingRef.current = false
          return
        }

        const data = (await response.json()) as {
          exists: boolean
          subscription: {
            id: string
            endpoint: string
            userId: string
          } | null
        }

        // If subscription doesn't exist in database, save it
        if (!data.exists && browserSubscription) {
          const saveResponse = await fetch("/api/push/subscribe", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              ...subscriptionData,
              userAgent: navigator.userAgent,
            }),
          })

          if (!saveResponse.ok) {
            // Failed to save - log but don't throw
            // console.log("Failed to save subscription to database")
          }
        }
      } catch (err) {
        // Sync error - log but don't throw (non-critical)
        // console.log("Error syncing subscription:", err)
      } finally {
        isSyncingRef.current = false
      }
    },
    []
  )

  // Check subscription status and sync with database
  const checkSubscription = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const supported = isPushNotificationSupported()
      setIsSupported(supported)

      if (!supported) {
        setIsLoading(false)
        return
      }

      // Check permission
      const currentPermission = getNotificationPermission()
      setPermission(currentPermission)

      // Register service worker
      await registerServiceWorker()

      // Check browser subscription (local)
      let browserSubscription = await getPushSubscription()

      // If permission is granted but no browser subscription exists, try to auto-subscribe
      if (currentPermission === "granted" && !browserSubscription) {
        try {
          const vapidPublicKey = getVapidPublicKey()
          browserSubscription =
            await subscribeToPushNotifications(vapidPublicKey)
          if (browserSubscription) {
            // Auto-subscribed successfully - now save to database
            await syncSubscription(browserSubscription)
          }
        } catch (autoSubscribeError) {
          // Auto-subscribe failed (maybe permission was revoked)
          // Don't throw - just continue with check
          // console.log("Auto-subscribe failed:", autoSubscribeError)
        }
      }

      // Update subscription status
      const finalSubscription =
        browserSubscription || (await getPushSubscription())
      setIsSubscribed(!!finalSubscription)

      // Sync with database if we have a browser subscription
      if (finalSubscription) {
        await syncSubscription(finalSubscription)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to check subscription"
      )
      // console.log("Error checking push subscription:", err)
    } finally {
      setIsLoading(false)
    }
  }, [getVapidPublicKey, syncSubscription])

  // Subscribe to push notifications
  const subscribe = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      if (!isPushNotificationSupported()) {
        throw new Error("Push notifications are not supported in this browser")
      }

      const vapidPublicKey = getVapidPublicKey()

      // Subscribe
      const subscription = await subscribeToPushNotifications(vapidPublicKey)

      if (!subscription) {
        throw new Error("Failed to subscribe to push notifications")
      }

      // Send subscription to server
      const subscriptionData = subscriptionToJSON(subscription)
      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...subscriptionData,
          userAgent: navigator.userAgent,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.error || "Failed to save subscription on server"
        )
      }

      // Sync with database (ensure it's saved)
      await syncSubscription(subscription)

      // Update state
      setIsSubscribed(true)
      setPermission("granted")
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to subscribe to push notifications"
      setError(errorMessage)
      // console.log("Error subscribing to push notifications:", err)

      // If permission was denied, update permission state
      if (errorMessage.includes("denied")) {
        setPermission("denied")
      }

      throw err
    } finally {
      setIsLoading(false)
    }
  }, [getVapidPublicKey])

  // Unsubscribe from push notifications
  const unsubscribe = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      if (!isPushNotificationSupported()) {
        throw new Error("Push notifications are not supported in this browser")
      }

      // Get current subscription
      const subscription = await getPushSubscription()

      if (subscription) {
        // Unsubscribe from browser
        await unsubscribeFromPushNotifications()

        // Remove from server
        const response = await fetch("/api/push/unsubscribe", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            endpoint: subscription.endpoint,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(
            errorData.error || "Failed to remove subscription from server"
          )
        }
      }

      // Update state
      setIsSubscribed(false)
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to unsubscribe from push notifications"
      setError(errorMessage)
      // console.log("Error unsubscribing from push notifications:", err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Check subscription on mount
  useEffect(() => {
    void checkSubscription()
  }, [checkSubscription])

  // Listen for permission changes
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return
    }

    const handlePermissionChange = () => {
      const currentPermission = getNotificationPermission()
      setPermission(currentPermission)
      if (currentPermission !== "granted") {
        setIsSubscribed(false)
      }
    }

    // Check permission periodically (some browsers don't fire events)
    const interval = setInterval(handlePermissionChange, 1000)

    return () => clearInterval(interval)
  }, [])

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    subscribe,
    unsubscribe,
    checkSubscription,
  }
}
