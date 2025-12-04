"use client"

import { useEffect } from "react"

import { useLocale } from "@/hooks/useLocale"
import { storeParentRef } from "@/lib/marketing-auth"

/**
 * Public page that handles referral codes from marketing site
 * Pattern: /ref/[refCode]
 *
 * This page:
 * 1. Stores parentRef in dashboard localStorage (last touch strategy - overwrites existing)
 * 2. Redirects to marketing site homepage
 */
export default function RefPage({
  params,
}: {
  params: { locale: string; refCode: string }
}) {
  const { locale } = useLocale()
  const refCode = params.refCode

  useEffect(() => {
    function redirectToMarketing() {
      const marketingUrl =
        process.env.NEXT_PUBLIC_MARKETING_APP_URL || "https://vitofarms.com"
      window.location.href = `${marketingUrl}/${locale}/`
    }

    if (!refCode) {
      // Invalid ref code, redirect to marketing site
      redirectToMarketing()
      return
    }

    // Store the referral code in dashboard localStorage
    // Uses last touch strategy - always overwrites with latest referral (unless same ref already present)
    storeParentRef(refCode)

    // Redirect to marketing site homepage
    redirectToMarketing()
  }, [refCode, locale])

  // Show a very minimal loading state during redirect
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center justify-center gap-3">
        <p className="text-lg font-medium text-foreground">Redirecting</p>
        <div className="inline-block size-8 animate-spin rounded-full border-4 border-dashed border-orange-200 border-t-orange-500" />
      </div>
    </div>
  )
}
