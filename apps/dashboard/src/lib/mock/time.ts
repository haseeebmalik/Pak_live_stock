/*
Shared mock time utilities to avoid cross-coupling between buyer and seller mocks.
Keeps a single time anchor for deterministic dates across components.
*/

// Singleton mock time anchor (moves with current day at 12:00 UTC)
// Keeps determinism within a single session while staying fresh day-to-day
function getTodayNoonUtc(): Date {
  const now = new Date()
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      12,
      0,
      0,
      0
    )
  )
}

export const MOCK_ANCHOR_DATE = getTodayNoonUtc()
export const MOCK_ANCHOR_ISO = MOCK_ANCHOR_DATE.toISOString()

// Helpers
const msInDay = 24 * 60 * 60 * 1000
export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * msInDay)
}
export function ymd(date: Date) {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, "0")
  const d = String(date.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}
export function ymdHm(date: Date) {
  const h = String(date.getUTCHours()).padStart(2, "0")
  const m = String(date.getUTCMinutes()).padStart(2, "0")
  return `${ymd(date)} ${h}:${m}`
}
