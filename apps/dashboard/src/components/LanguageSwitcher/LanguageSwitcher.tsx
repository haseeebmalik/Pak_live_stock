"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { type Locale, SUPPORTED_LOCALES } from "@package/utils"

import { useLocale } from "@/hooks/useLocale"

export function LanguageSwitcher() {
  const { locale, changeLocale } = useLocale()

  const handleLanguageChange = async (newLocale: string) => {
    await changeLocale(newLocale as Locale)
  }

  return (
    <Select value={locale} onValueChange={handleLanguageChange}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(SUPPORTED_LOCALES).map(([code, name]) => (
          <SelectItem key={code} value={code}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
