/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect, type ReactNode } from "react"

import { i18n } from "@/lib/i18n"
import { LOCALE_STORAGE_KEY, type Locale } from "@/lib/locale"

interface I18nLocaleSyncProps {
  locale: Locale
  children: ReactNode
}

/**
 * Syncs i18next language to the URL locale so the marketing site respects the
 * locale in the URL (e.g. /en/ or /ur/). URL is the source of truth: we set
 * i18n from the URL and persist to localStorage so the LanguageDetector does
 * not override with a stale value (e.g. Urdu) when visiting localhost:3000/en.
 * Must wrap the app tree before any component that uses useTranslation().
 */
export function I18nLocaleSync({ locale, children }: I18nLocaleSyncProps) {
  // Sync during render so SSR and first client paint use URL locale immediately
  if (i18n.language !== locale) {
    i18n.language = locale
    void i18n.changeLanguage(locale)
  }

  useEffect(() => {
    if (i18n.language !== locale) {
      void i18n.changeLanguage(locale)
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    }
  }, [locale])

  return <>{children}</>
}
