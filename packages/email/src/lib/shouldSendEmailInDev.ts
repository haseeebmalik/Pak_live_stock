/**
 * Whether SEND_EMAIL_IN_DEV is enabled (accepts "true", "1", "yes" case-insensitive).
 * Use this in dev to send real emails via Resend instead of only logging links.
 */
export function isSendEmailInDevEnabled(): boolean {
  const v = process.env.SEND_EMAIL_IN_DEV?.toLowerCase().trim()
  return v === "true" || v === "1" || v === "yes"
}

/**
 * True when we should send the email (production, or dev with SEND_EMAIL_IN_DEV enabled).
 */
export function shouldSendEmail(): boolean {
  return (
    process.env.NEXT_PUBLIC_APP_ENV === "production" ||
    isSendEmailInDevEnabled()
  )
}

/**
 * Log current email-send state in dev (for debugging). Call only when NEXT_PUBLIC_APP_ENV !== "production".
 */
export function logDevEmailState(context: string): void {
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") return
  const raw = process.env.SEND_EMAIL_IN_DEV
  const enabled = isSendEmailInDevEnabled()
  const resendSet = !!(
    process.env.RESEND_KEY && process.env.RESEND_KEY !== "RESEND"
  )
  const willSend = shouldSendEmail()
  // eslint-disable-next-line no-console
  console.log(
    `[DEV][Auth] ${context} | SEND_EMAIL_IN_DEV="${String(raw ?? "").trim()}" → enabled=${enabled} | RESEND_KEY set=${resendSet} | will send=${willSend}`
  )
  if (!willSend && !enabled) {
    // eslint-disable-next-line no-console
    console.log(
      "[DEV][Auth] To send real emails in dev, set SEND_EMAIL_IN_DEV=true (or 1/yes) in .env at repo root (when using pnpm dev from root) or in apps/dashboard/.env"
    )
  }
}
