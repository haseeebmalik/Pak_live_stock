"use client"

import { Button } from "@package/ui/button"
import { type Locale, SUPPORTED_LOCALES } from "@package/utils"

import { useLocale } from "@/hooks/useLocale"

export function LanguageSwitcher() {
  const { locale, changeLocale } = useLocale()

  const alternateLocale = locale === "en" ? "ur" : "en"
  const alternateName = SUPPORTED_LOCALES[alternateLocale]

  const handleLanguageChange = async () => {
    const newLocale = alternateLocale as Locale

    // On the marketing site we only change the client-side locale
    // (URL, localStorage, and cookie). The dashboard app is responsible
    // for syncing the preferred locale to the database when the user
    // is authenticated there.
    await changeLocale(newLocale)
  }

  return (
    <Button
      className="min-w-24 font-medium"
      size="sm"
      variant="ghost"
      onClick={handleLanguageChange}
    >
      {alternateName}
    </Button>
  )
}
