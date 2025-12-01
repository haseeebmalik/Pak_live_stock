"use client"

import { useEffect } from "react"

import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

import { useLocale } from "@/hooks/useLocale"
import { getAndClearOrderAction } from "@/lib/marketing-auth"

/**
 * Component that checks for pending order actions on dashboard root page
 * This serves as a final fallback to ensure users are redirected to their intended destination
 * after completing onboarding or if they somehow reach the dashboard root
 */
export function PendingActionRedirect() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { locale } = useLocale()

  useEffect(() => {
    // Only proceed if user is authenticated and has onboarded
    if (status !== "authenticated") {
      return
    }

    const hasOnboarded = session.user.hasOnboarded
    if (!hasOnboarded) {
      return // User should be redirected to onboarding by middleware
    }

    // Small delay to ensure page has loaded
    const timer = setTimeout(() => {
      const pendingAction = getAndClearOrderAction()

      if (pendingAction) {
        const { orderId, action } = pendingAction

        // Redirect to the stored action
        if (action === "offer") {
          router.push(`/${locale}/seller/orders/${orderId}/negotiate`)
        } else {
          router.push(`/${locale}/client/orders/${orderId}`)
        }
      }
    }, 300) // Small delay for better UX

    return () => clearTimeout(timer)
  }, [router, status, session, locale])

  // This component doesn't render anything visible
  return null
}
