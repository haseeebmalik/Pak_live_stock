// Centralized locale configuration
export const SUPPORTED_LOCALES = {
  en: "English",
  ur: "اردو",
} as const

export const locales = Object.keys(SUPPORTED_LOCALES) as Array<
  keyof typeof SUPPORTED_LOCALES
>
export type Locale = keyof typeof SUPPORTED_LOCALES
export const defaultLocale: Locale = "en"
export const LOCALE_STORAGE_KEY = "preferred-locale"
