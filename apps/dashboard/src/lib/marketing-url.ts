/**
 * Get the marketing site URL from environment
 */
export function getMarketingUrl(): string {
  return process.env.NEXT_PUBLIC_MARKETING_APP_URL || "http://localhost:3001"
}
