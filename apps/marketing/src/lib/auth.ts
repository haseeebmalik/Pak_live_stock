/**
 * Authentication utilities for the marketing site
 * Following the same pattern as existing signin buttons on marketing site
 * Uses URL parameters instead of localStorage for better browser compatibility
 */
//
export function getAppBaseUrl(): string {
  const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    url.hostname = `app.${url.hostname}`
  }
  return url.toString()
}

/**
 * Redirect to dashboard app signin page with orderId in URL.
 * Pattern: /[locale]/signin/orderId/[orderId]/[action]
 * Locale is included so the dashboard opens in the same language as the marketing site.
 */
export function redirectToOrderSignin(
  orderId: string,
  action: "offer" | "details",
  locale: string
): void {
  const base = getAppBaseUrl()
  const url = `${base}${locale}/signin/orderId/${orderId}/${action}`
  window.location.href = url
}
