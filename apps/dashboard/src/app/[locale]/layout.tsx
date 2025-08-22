import type { ReactNode } from "react"

import { getValidLocale } from "@/lib/locale"

interface LocaleLayoutProps {
  children: ReactNode
  params: { locale: string }
}

export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = getValidLocale(params.locale)

  return <div data-locale={locale}>{children}</div>
}
