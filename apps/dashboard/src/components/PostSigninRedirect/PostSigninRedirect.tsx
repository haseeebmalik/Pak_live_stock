/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useEffect } from "react"

import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

import { useLocale } from "@/hooks/useLocale"
import { getAndClearOrderAction } from "@/lib/marketing-auth"

export function PostSigninRedirect() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { locale } = useLocale()

  useEffect(() => {
    if (status !== "authenticated") {
      return
    }

    const hasOnboarded = session?.user?.hasOnboarded
    if (!hasOnboarded) {
      return
    }

    const timer = setTimeout(() => {
      // Note: redirectAfterSignin is handled by middleware via cookie
      // This component only handles order actions and default redirect

      // Check for pending order action
      const pendingAction = getAndClearOrderAction()
      if (pendingAction) {
        const { orderId, action } = pendingAction
        if (action === "offer") {
          router.push(`/${locale}/seller/orders/${orderId}/negotiate`)
        } else {
          router.push(`/${locale}/client/orders/${orderId}`)
        }
        return
      }

      // Default: redirect to dashboard
      router.push(`/${locale}/`)
    }, 500)

    return () => clearTimeout(timer)
  }, [router, status, session, locale])

  return null
}
