export const ORDERS_OPEN_FROM = new Date("2026-01-01T00:00:00.000Z")

export function areOrdersOpen(now: Date = new Date()): boolean {
  return now >= ORDERS_OPEN_FROM
}
