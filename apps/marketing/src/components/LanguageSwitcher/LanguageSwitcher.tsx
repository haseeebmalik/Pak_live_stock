"use client"

import { Button } from "@package/ui/button"
import { type Locale, SUPPORTED_LOCALES } from "@package/utils"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

export function LanguageSwitcher() {
  const { locale, changeLocale } = useLocale()
  const setPreferredLocale = api.user.setPreferredLocale.useMutation()

  const alternateLocale = locale === "en" ? "ur" : "en"
  const alternateName = SUPPORTED_LOCALES[alternateLocale]

  const handleLanguageChange = async () => {
    const newLocale = alternateLocale as Locale

    // If user is authenticated, keep DB preference in sync as well.
    // If this fails (e.g. unauthenticated), we still change the locale client-side.
    setPreferredLocale.mutate({ preferredLocale: newLocale })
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
