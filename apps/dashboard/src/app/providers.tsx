/* eslint-disable import/order, react/jsx-sort-props */
"use client"

import { ThemeProvider } from "@package/ui/theme-provider"
import { Toaster } from "@package/ui/toast"
import { SessionProvider } from "next-auth/react"
import { I18nextProvider } from "react-i18next"

import { i18n } from "@/lib/i18n"
import { TRPCReactProvider } from "@/lib/trpc/react"
import { PushNotificationProvider } from "@/components/PushNotificationProvider"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider
          disableTransitionOnChange
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          forcedTheme="light"
        >
          <SessionProvider>
            <TRPCReactProvider>
              <PushNotificationProvider>{children}</PushNotificationProvider>
            </TRPCReactProvider>
          </SessionProvider>
        </ThemeProvider>
      </I18nextProvider>
      <Toaster />
    </>
  )
}
