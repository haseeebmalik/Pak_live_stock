"use client"

import { ThemeProvider } from "@package/ui/theme-provider"
import { Toaster } from "@package/ui/toast"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { RootProvider } from "fumadocs-ui/provider"

import { TRPCReactProvider } from "@/lib/trpc/react"
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TRPCReactProvider>
      <ThemeProvider
        disableTransitionOnChange
        enableSystem
        attribute="class"
        defaultTheme="system"
      >
        <RootProvider>{children}</RootProvider>
      </ThemeProvider>
      <Toaster />
      <SpeedInsights />
    </TRPCReactProvider>
  )
}
