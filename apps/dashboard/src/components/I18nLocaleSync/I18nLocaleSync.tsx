/* eslint-disable import/order, sort-imports  */
"use client"

import { useEffect, type ReactNode } from "react"

import { LOCALE_STORAGE_KEY, type Locale } from "@/lib/locale"
import { i18n } from "@/lib/i18n"

interface I18nLocaleSyncProps {
  locale: Locale
  children: ReactNode
}

/**
 * Syncs i18next language to the URL locale so server and client render the same
 * translations and avoid hydration mismatches (e.g. Server: "Order now" vs Client: "آرڈر کریں").
 * URL is the source of truth: we set i18n from the URL and persist to localStorage so the
 * LanguageDetector (which reads localStorage first) does not override with a stale value on load.
 * Preferred locale is set once at onboarding and updated only when user changes language via the lang switcher.
 * Must wrap the app tree before any component that uses useTranslation().
 */
export function I18nLocaleSync({ locale, children }: I18nLocaleSyncProps) {
  // Sync during render so SSR and first client paint use URL locale immediately
  // Force synchronous language change to prevent flash
  if (i18n.language !== locale) {
    // Set language synchronously
    i18n.language = locale
    // Also trigger the change event for react-i18next
    void i18n.changeLanguage(locale)
  }

  // On client: call changeLanguage so react-i18next re-renders, and persist URL locale to
  // localStorage so on next full load the detector reads it and does not override with stale "ur"
  useEffect(() => {
    if (i18n.language !== locale) {
      void i18n.changeLanguage(locale)
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
      // Also persist to a cookie so middleware can respect the user's
      // preferred locale when redirecting from root (e.g. / → /ur/)
      document.cookie = `${LOCALE_STORAGE_KEY}=${locale}; path=/; max-age=${
        60 * 60 * 24 * 365
      }; samesite=lax`
    }
  }, [locale])

  return <>{children}</>
}
