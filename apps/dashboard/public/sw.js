/* eslint-env serviceworker */
/*eslint-disable @typescript-eslint/no-unnecessary-condition */
// Service Worker for Web Push Notifications
const CACHE_NAME = "push-notifications-v1"
const NOTIFICATION_ICON = "/logo.svg" // You can customize this

// Install event - cache resources
self.addEventListener("install", () => {
  self.skipWaiting() // Activate immediately
})

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    })
  )
  return self.clients.claim() // Take control of all pages immediately
})

// Push event - handle incoming push notifications
self.addEventListener("push", (event) => {
  let notificationData = {
    title: "New Notification",
    body: "You have a new notification",
    icon: NOTIFICATION_ICON,
    badge: NOTIFICATION_ICON,
    tag: "default",
    requireInteraction: false,
    data: {},
  }

  // Parse push data if available
  if (event.data) {
    try {
      const data = event.data.json()
      notificationData = {
        ...notificationData,
        ...data,
      }
    } catch (e) {
      // If not JSON, try text
      notificationData.body = event.data.text() || notificationData.body
    }
  }

  const notificationOptions = {
    body: notificationData.body,
    icon: notificationData.icon || NOTIFICATION_ICON,
    badge: notificationData.badge || NOTIFICATION_ICON,
    tag: notificationData.tag || "default",
    requireInteraction: notificationData.requireInteraction || false,
    data: notificationData.data || {},
    actions: notificationData.actions || [],
    vibrate: notificationData.vibrate || [200, 100, 200],
    timestamp: notificationData.timestamp || Date.now(),
  }

  event.waitUntil(
    self.registration.showNotification(
      notificationData.title,
      notificationOptions
    )
  )
})

// Notification click event - handle when user clicks on notification or action button
self.addEventListener("notificationclick", (event) => {
  event.notification.close()

  const notificationData = event.notification.data || {}
  const urlToOpen = notificationData.url || "/"

  // Handle action button clicks (e.g., "View Detail" button)
  // If event.action is set, it means a button was clicked
  // For now, all buttons navigate to the same URL as clicking the notification
  if (event.action === "view-detail" || !event.action) {
    event.waitUntil(
      clients
        .matchAll({
          type: "window",
          includeUncontrolled: true,
        })
        .then((clientList) => {
          // Check if there's already a window/tab open with the target URL
          for (let i = 0; i < clientList.length; i++) {
            const client = clientList[i]
            if (client.url === urlToOpen && "focus" in client) {
              return client.focus()
            }
          }
          // If not, open a new window/tab
          if (clients.openWindow) {
            return clients.openWindow(urlToOpen)
          }
        })
    )
  }
})

// Notification close event (optional - for analytics)
self.addEventListener("notificationclose", () => {
  // You can send analytics here if needed
  // console.log('Notification closed:', event.notification.tag)
})
