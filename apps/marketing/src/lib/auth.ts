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
 * Redirect to dashboard app signin page with orderId in URL
 * Pattern: /signin/orderId/[orderId]/[action]
 * The dashboard public page will handle storing in localStorage and auth redirects
 */
export function redirectToOrderSignin(
  orderId: string,
  action: "offer" | "details"
): void {
  const base = getAppBaseUrl()
  // Use URL path segments instead of query params for better browser compatibility
  const url = `${base}signin/orderId/${orderId}/${action}`
  window.location.href = url
}
