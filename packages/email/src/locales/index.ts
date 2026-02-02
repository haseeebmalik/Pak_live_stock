import en from "./en.json"
import ur from "./ur.json"

export type EmailLocale = "en" | "ur"

export type EmailTranslations = typeof en

const translations: Record<EmailLocale, EmailTranslations> = {
  en,
  ur,
}

const supportedLocales: EmailLocale[] = ["en", "ur"]

/**
 * Get email translations for a locale. Falls back to "en" if locale is not supported.
 */
export function getEmailTranslations(
  locale?: string | null
): EmailTranslations {
  const normalized =
    locale && supportedLocales.includes(locale as EmailLocale)
      ? (locale as EmailLocale)
      : "en"
  return translations[normalized]
}
