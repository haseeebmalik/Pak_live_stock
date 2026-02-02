import { resend } from "./resend"

type EmailOptions = {
  from?: string
  email: string[]
  subject: string
  react: React.ReactElement
}

/** Resend 403: with onboarding@resend.dev you can only send TO the email you signed up with. Add a verified domain at resend.com/domains to send to any address. */
function logResend403Help(): void {
  // eslint-disable-next-line no-console
  console.error(
    "[Resend 403] When using onboarding@resend.dev you can only send TO the email address that signed up for Resend. To send to other addresses: add and verify a domain at https://resend.com/domains and set RESEND_EMAIL_DOMAIN to e.g. noreply@yourdomain.com"
  )
}

export async function sendEmail(options: EmailOptions) {
  const from = options.from ?? `VitoFarms <${process.env.RESEND_EMAIL_DOMAIN}>`
  try {
    return await resend.emails.send({
      from,
      to: options.email,
      subject: options.subject,
      react: options.react,
    })
  } catch (err: unknown) {
    const status =
      err && typeof err === "object" && "statusCode" in err
        ? (err as { statusCode?: number }).statusCode
        : null
    const message = err instanceof Error ? err.message : String(err)
    if (
      status === 403 ||
      (typeof message === "string" && message.includes("403"))
    ) {
      logResend403Help()
    }
    // eslint-disable-next-line no-console
    console.error("[Resend] send failed:", message, err)
    throw err
  }
}
