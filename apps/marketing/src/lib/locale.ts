// Simple, centralized locale configuration
export {
  SUPPORTED_LOCALES,
  locales,
  defaultLocale,
  LOCALE_STORAGE_KEY,
  // type Locale
} from "@package/utils"
export type { Locale } from "@package/utils"

import { defaultLocale, LOCALE_STORAGE_KEY, locales } from "@package/utils"

import type { Locale } from "@package/utils"

// Simple locale validation
export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale)
}

export function getValidLocale(locale: string): Locale {
  return isValidLocale(locale) ? locale : defaultLocale
}

// Get locale from URL path
export function getLocaleFromPath(pathname: string): Locale {
  const segments = pathname.split("/").filter(Boolean)
  const potentialLocale = segments[0]
  return isValidLocale(potentialLocale) ? potentialLocale : defaultLocale
}

// Get current locale with simple fallback
export function getCurrentLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale

  // Try URL first
  const urlLocale = getLocaleFromPath(window.location.pathname)
  if (urlLocale !== defaultLocale) return urlLocale

  // Try localStorage
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
  if (stored && isValidLocale(stored)) return stored

  return defaultLocale
}
