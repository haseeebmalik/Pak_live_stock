/**
 * Web Push Notification Utilities
 *
 * This module provides utilities for managing web push notifications
 * including subscription management and permission handling.
 */

export interface PushSubscriptionData {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

/**
 * Check if the browser supports push notifications
 */
export function isPushNotificationSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  )
}

/**
 * Check current notification permission status
 */
export function getNotificationPermission(): NotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied"
  }
  return Notification.permission
}

/**
 * Request notification permission from the user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isPushNotificationSupported()) {
    throw new Error("Push notifications are not supported in this browser")
  }

  if (Notification.permission === "granted") {
    return "granted"
  }

  if (Notification.permission === "denied") {
    throw new Error("Notification permission has been denied")
  }

  const permission = await Notification.requestPermission()
  return permission
}

/**
 * Register service worker
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    })
    return registration
  } catch (error) {
    // console.error('Service Worker registration failed:', error)
    return null
  }
}

/**
 * Get push subscription from service worker
 */
export async function getPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushNotificationSupported()) {
    return null
  }

  try {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    return subscription
  } catch (error) {
    // console.error('Error getting push subscription:', error)
    return null
  }
}

/**
 * Subscribe to push notifications
 */
export async function subscribeToPushNotifications(
  applicationServerKey: string
): Promise<PushSubscription | null> {
  if (!isPushNotificationSupported()) {
    throw new Error("Push notifications are not supported in this browser")
  }

  // Check permission first
  const permission = await requestNotificationPermission()
  if (permission !== "granted") {
    throw new Error("Notification permission was not granted")
  }

  // Register service worker if not already registered
  const registration = await navigator.serviceWorker.ready

  // Check if already subscribed
  let subscription = await registration.pushManager.getSubscription()
  if (subscription) {
    return subscription
  }

  // Convert VAPID key from base64 URL to Uint8Array
  const vapidKey = urlBase64ToUint8Array(applicationServerKey)

  // Subscribe to push notifications
  subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: vapidKey as BufferSource,
  })

  return subscription
}

/**
 * Unsubscribe from push notifications
 */
export async function unsubscribeFromPushNotifications(): Promise<boolean> {
  if (!isPushNotificationSupported()) {
    return false
  }

  try {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()

    if (subscription) {
      const result = await subscription.unsubscribe()
      return result
    }

    return true
  } catch (error) {
    // console.error('Error unsubscribing from push notifications:', error)
    return false
  }
}

/**
 * Convert push subscription to JSON format for sending to server
 */
export function subscriptionToJSON(
  subscription: PushSubscription
): PushSubscriptionData {
  const key = subscription.getKey("p256dh")
  const auth = subscription.getKey("auth")

  if (!key || !auth) {
    throw new Error("Invalid subscription keys")
  }

  return {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: arrayBufferToBase64(key),
      auth: arrayBufferToBase64(auth),
    },
  }
}

/**
 * Convert base64 URL string to Uint8Array
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

/**
 * Convert ArrayBuffer to base64 string
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ""
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return window.btoa(binary)
}
