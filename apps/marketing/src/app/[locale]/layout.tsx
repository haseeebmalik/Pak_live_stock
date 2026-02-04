import type { ReactNode } from "react"

import { I18nLocaleSync } from "@/components/I18nLocaleSync"
import { getValidLocale } from "@/lib/locale"

interface LocaleLayoutProps {
  children: ReactNode
  params: { locale: string }
}

export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = getValidLocale(params.locale)

  return (
    <div data-locale={locale}>
      <I18nLocaleSync locale={locale}>{children}</I18nLocaleSync>
    </div>
  )
}
