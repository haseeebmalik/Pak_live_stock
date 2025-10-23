import { URLSearchParams } from "url"

export interface VerifyTurnstileOptions {
  token?: string
  ip?: string
}

export interface VerifyTurnstileResult {
  success: boolean
  "error-codes"?: string[]
  challenge_ts?: string
  hostname?: string
  skipped?: boolean
  bypassed?: boolean
  errorMessage?: string
}

function getBooleanFromEnv(
  value: string | undefined,
  defaultValue: boolean
): boolean {
  if (value === undefined || value === "") return defaultValue
  const normalized = value.toLowerCase().trim()
  return normalized === "1" || normalized === "true" || normalized === "yes"
}

const TURNSTILE_ENABLED = getBooleanFromEnv(
  process.env.TURNSTILE_ENABLED,
  false
)
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY
const TURNSTILE_BYPASS_FOR_DEV = getBooleanFromEnv(
  process.env.TURNSTILE_BYPASS_FOR_DEV,
  false
)
const TURNSTILE_VERIFY_URL =
  process.env.TURNSTILE_VERIFY_URL ||
  "https://challenges.cloudflare.com/turnstile/v0/siteverify"

export async function verifyTurnstileToken({
  token,
  ip,
}: VerifyTurnstileOptions): Promise<VerifyTurnstileResult> {
  if (!TURNSTILE_ENABLED) {
    return { success: true, skipped: true }
  }

  const isProd = process.env.NEXT_PUBLIC_APP_ENV === "production"
  if (!isProd && TURNSTILE_BYPASS_FOR_DEV) {
    return { success: true, bypassed: true }
  }

  if (!token || !TURNSTILE_SECRET_KEY) {
    return {
      success: false,
      errorMessage: !token
        ? "Turnstile token is required"
        : "Turnstile configuration error",
      "error-codes": !token ? ["missing-input-response"] : ["invalid-secret"],
    }
  }

  try {
    const formData = new URLSearchParams()
    formData.append("secret", TURNSTILE_SECRET_KEY)
    formData.append("response", token)
    if (ip) {
      formData.append("remoteip", ip)
    }

    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    })

    const rawJson = (await res.json()) as unknown
    const isObject = typeof rawJson === "object" && rawJson !== null
    const data: VerifyTurnstileResult =
      isObject && "success" in (rawJson as Record<string, unknown>)
        ? (rawJson as VerifyTurnstileResult)
        : { success: false }
    // Normalize potential casing differences without using any
    const record: Record<string, unknown> = isObject
      ? (rawJson as Record<string, unknown>)
      : {}
    const errorCodesRaw = (record["error-codes"] ??
      record.errorCodes) as unknown
    const errorCodes =
      Array.isArray(errorCodesRaw) &&
      errorCodesRaw.every((v) => typeof v === "string")
        ? (errorCodesRaw as string[])
        : undefined
    data["error-codes"] = errorCodes

    // Add user-friendly error message based on error codes
    if (!data.success && errorCodes && errorCodes.length > 0) {
      const errorMessages: Record<string, string> = {
        "missing-input-secret": "Turnstile configuration error",
        "invalid-input-secret": "Turnstile configuration error",
        "missing-input-response": "Turnstile token is required",
        "invalid-input-response": "Invalid Turnstile token",
        "bad-request": "Invalid request to Turnstile",
        "timeout-or-duplicate": "Turnstile token expired or already used",
        "internal-error": "Turnstile verification failed",
      }

      data.errorMessage =
        errorMessages[errorCodes[0]] || "Turnstile verification failed"
    }

    return data
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Turnstile verification failed:", err)
    return {
      success: false,
      "error-codes": ["internal-error"],
      errorMessage: "Turnstile verification failed",
    }
  }
}
