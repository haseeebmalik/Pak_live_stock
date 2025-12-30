export const ORDERS_OPEN_FROM = new Date("2026-01-07T00:00:00.000Z")

/**
 * Returns whether orders are open.
 *
 * - In **production**, this checks against `ORDERS_OPEN_FROM`.
 * - In **non-production** (dev, preview, test, etc.), this always returns `true`
 *   so you can keep developing before the real opening date.
 */
export function areOrdersOpen(now: Date = new Date()): boolean {
  const env = process.env.NEXT_PUBLIC_APP_ENV

  // Allow everything outside of production
  if (env !== "production") {
    return true
  }

  // Real gate in production
  return now >= ORDERS_OPEN_FROM
}
