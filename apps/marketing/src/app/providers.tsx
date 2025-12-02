"use client"

import { ThemeProvider } from "@package/ui/theme-provider"
import { Toaster } from "@package/ui/toast"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { RootProvider } from "fumadocs-ui/provider"
import { I18nextProvider } from "react-i18next"

import { HtmlLangSetter } from "@/components/Language/HtmlLangSetter"
import { i18n } from "@/lib/i18n"
import { TRPCReactProvider } from "@/lib/trpc/react"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <TRPCReactProvider>
        <ThemeProvider
          disableTransitionOnChange
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          forcedTheme="light"
        >
          <HtmlLangSetter />
          <RootProvider>{children}</RootProvider>
        </ThemeProvider>
        <Toaster />
        <SpeedInsights />
      </TRPCReactProvider>
    </I18nextProvider>
  )
}
