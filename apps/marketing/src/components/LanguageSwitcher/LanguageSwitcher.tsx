"use client"

import { Button } from "@package/ui/button"
import { type Locale, SUPPORTED_LOCALES } from "@package/utils"

import { useLocale } from "@/hooks/useLocale"

export function LanguageSwitcher() {
  const { locale, changeLocale } = useLocale()

  const alternateLocale = locale === "en" ? "ur" : "en"
  const alternateName = SUPPORTED_LOCALES[alternateLocale]

  const handleLanguageChange = async () => {
    await changeLocale(alternateLocale as Locale)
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
