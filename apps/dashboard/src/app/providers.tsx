"use client"

import { ThemeProvider } from "@package/ui/theme-provider"
import { Toaster } from "@package/ui/toast"
import { SessionProvider } from "next-auth/react"

import { TRPCReactProvider } from "@/lib/trpc/react"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeProvider
        disableTransitionOnChange
        enableSystem
        attribute="class"
        defaultTheme="system"
      >
        <SessionProvider>
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </SessionProvider>
      </ThemeProvider>
      <Toaster />
    </>
  )
}
