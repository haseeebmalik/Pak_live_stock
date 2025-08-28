// Client-side Turnstile config derived from public env vars

export type TurnstileTheme = "auto" | "light" | "dark"

export interface TurnstileClientConfig {
  enabled: boolean
  siteKey: string | null
  theme: TurnstileTheme
}

function getBooleanFromEnv(
  value: string | undefined,
  defaultValue: boolean
): boolean {
  if (value === undefined || value === "") return defaultValue
  const normalized = value.toLowerCase().trim()
  return normalized === "1" || normalized === "true" || normalized === "yes"
}

function getThemeFromEnv(
  value: string | undefined,
  defaultValue: TurnstileTheme
): TurnstileTheme {
  const normalized = value?.toLowerCase().trim()
  return normalized === "light" ||
    normalized === "dark" ||
    normalized === "auto"
    ? (normalized as TurnstileTheme)
    : defaultValue
}

export const turnstileClientConfig: TurnstileClientConfig = {
  enabled: getBooleanFromEnv(process.env.NEXT_PUBLIC_TURNSTILE_ENABLED, false),
  siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || null,
  theme: getThemeFromEnv(process.env.NEXT_PUBLIC_TURNSTILE_THEME, "auto"),
}

export const isTurnstileEnabled = (): boolean =>
  turnstileClientConfig.enabled && turnstileClientConfig.siteKey !== null
