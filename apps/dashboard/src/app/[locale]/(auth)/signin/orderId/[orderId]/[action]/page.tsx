/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect } from "react"
import { useTranslation } from "react-i18next"

import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

import { useLocale } from "@/hooks/useLocale"

/**
 * Public page that handles orderId from marketing site
 * Pattern: /signin/orderId/[orderId]/[action]
 *
 * This page:
 * - If user is NOT authenticated: Store in localStorage and redirect to signin
 * - If user IS authenticated: Store in localStorage and redirect directly to target page
 */
export default function OrderSigninRedirectPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const { locale } = useLocale()
  const { t } = useTranslation("auth")
  const orderId = params.orderId as string
  const action = params.action as "offer" | "details" | undefined

  useEffect(() => {
    if (!orderId) {
      // Invalid URL, redirect to signin
      router.push(`/${locale}/signin`)
      return
    }

    // Always store the action in localStorage (needed for both authenticated and unauthenticated flows)
    const actionData = {
      orderId,
      action: action || "offer", // Default to offer if action not specified
      timestamp: Date.now(),
    }

    localStorage.setItem(
      "pak-livestock-pending-action",
      JSON.stringify(actionData)
    )

    // Wait for session status to resolve
    if (status === "loading") {
      return // Wait for authentication check
    }

    if (status === "authenticated") {
      // User is already authenticated, redirect directly to appropriate page
      // The target page will clear the pending action via ClearPendingAction component
      if (action === "offer") {
        router.push(`/${locale}/seller/orders/${orderId}/negotiate`)
      } else {
        // Default to order details (client view)
        router.push(`/${locale}/client/orders/${orderId}`)
      }
    } else {
      // User is not authenticated, just redirect to signin
      // PostSigninRedirect component will handle redirect after signin
      router.push(`/${locale}/signin`)
    }
  }, [orderId, action, status, session, router, locale])

  // Simple centered loader that does not rely on global CSS frameworks
  function CenterScreen({ label }: { label: string }) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100svh",
          alignItems: "center",
          justifyContent: "center",
          background: "#fafafa",
          padding: "24px",
        }}
      >
        <div className="pls-card" style={{ textAlign: "center" }}>
          <div className="pls-spinner" />
          <p aria-live="polite" className="pls-text">
            {label}
          </p>
        </div>
        <style jsx>{`
          .pls-card {
            padding: 24px 28px;
            border-radius: 14px;
            background: #ffffff;
            box-shadow:
              0 10px 30px rgba(0, 0, 0, 0.08),
              0 2px 8px rgba(0, 0, 0, 0.05);
          }
          .pls-spinner {
            width: 40px;
            height: 40px;
            margin: 0 auto;
            border: 3px solid rgba(2, 6, 23, 0.12);
            border-top-color: #0ea5e9; /* brand-ish accent */
            border-radius: 50%;
            animation: pls-spin 0.9s linear infinite;
          }
          .pls-text {
            margin-top: 12px;
            color: #6b7280;
            font:
              500 14px/1.2 system-ui,
              -apple-system,
              Segoe UI,
              Roboto,
              Ubuntu,
              Cantarell,
              Noto Sans,
              "Helvetica Neue",
              Arial,
              "Apple Color Emoji",
              "Segoe UI Emoji";
          }
          @keyframes pls-spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    )
  }

  // Show loading state while checking authentication
  if (status === "loading") {
    return <CenterScreen label={t("redirect.loading")} />
  }

  // This page should redirect quickly, so minimal UI
  return <CenterScreen label={t("redirect.redirecting")} />
}
