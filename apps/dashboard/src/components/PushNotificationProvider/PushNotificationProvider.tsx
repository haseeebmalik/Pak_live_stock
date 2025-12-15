/*eslint-disable no-console, import/order, react/jsx-sort-props  */
"use client"

import { useEffect } from "react"
import { registerServiceWorker } from "@/lib/push-notifications"

/**
 * Provider component that registers the service worker on mount
 * Add this to your root layout or app component
 *
 * @example
 * ```tsx
 * <PushNotificationProvider>
 *   <App />
 * </PushNotificationProvider>
 * ```
 */
export function PushNotificationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    // Register service worker on mount
    registerServiceWorker().catch(() => {
      // console.log("Failed to register service worker:", error)
    })
  }, [])

  return <>{children}</>
}
