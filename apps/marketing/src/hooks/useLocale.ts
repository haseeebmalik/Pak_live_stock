"use client"

import { usePathname, useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import {
  getLocaleFromPath,
  type Locale,
  LOCALE_STORAGE_KEY,
} from "@/lib/locale"

export function useLocale() {
  const { i18n } = useTranslation()
  const pathname = usePathname()
  const router = useRouter()

  const currentLocale = getLocaleFromPath(pathname)

  const changeLocale = async (newLocale: Locale) => {
    try {
      // Save preference
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale)
      if (typeof window !== "undefined") {
        document.cookie = `${LOCALE_STORAGE_KEY}=${newLocale}; path=/; max-age=${
          60 * 60 * 24 * 365
        }; samesite=lax`
      }

      // Update i18next if available
      if (typeof i18n.changeLanguage === "function") {
        await i18n.changeLanguage(newLocale)
      }

      // Update URL - simple replacement of first segment
      const segments = pathname.split("/").filter(Boolean)
      segments[0] = newLocale
      router.push("/" + segments.join("/"))
    } catch (error) {
      // Still navigate even if i18n fails
      const segments = pathname.split("/").filter(Boolean)
      segments[0] = newLocale
      router.push("/" + segments.join("/"))
    }
  }

  return {
    locale: currentLocale,
    changeLocale,
  }
}
