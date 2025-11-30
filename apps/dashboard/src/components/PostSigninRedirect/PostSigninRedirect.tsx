"use client"

import { useEffect } from "react"

import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

import { useLocale } from "@/hooks/useLocale"
import { getAndClearOrderAction } from "@/lib/marketing-auth"

/**
 * Component that handles post-signin redirects based on stored order actions
 * Should be placed in the signin page
 *
 * This ONLY runs AFTER successful signin (when user is authenticated)
 * Checks localStorage for pending actions from the marketing site
 * and redirects users to the appropriate page instead of default dashboard
 */
export function PostSigninRedirect() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { locale } = useLocale()

  useEffect(() => {
    // Only proceed if user is authenticated (after successful signin)
    if (status !== "authenticated") {
      return // Wait for authentication or do nothing if not authenticated
    }

    // Small delay to ensure the page has loaded and user is fully authenticated
    const timer = setTimeout(() => {
      const pendingAction = getAndClearOrderAction()

      if (pendingAction) {
        const { orderId, action } = pendingAction

        // Redirect to the stored action instead of default dashboard
        if (action === "offer") {
          // Redirect to offer form (seller route)
          router.push(`/${locale}/seller/orders/${orderId}/negotiate`)
        } else {
          // Redirect to order details (client route by default)
          router.push(`/${locale}/client/orders/${orderId}`)
        }
      }
      // If no pending action, user will see default dashboard page
    }, 1000) // 1 second delay for smooth UX

    return () => clearTimeout(timer)
  }, [router, status, session, locale])

  // This component doesn't render anything visible
  return null
}
