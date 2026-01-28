/* eslint-disable import/named, import/order */
import { cache } from "react"

import { CrispChat } from "@package/crisp"
import { featureFlags } from "@package/utils"
import { Analytics } from "@vercel/analytics/react"
import { Archivo_Black, Sarabun } from "next/font/google"
import Script from "next/script"

import "@/app/globals.css"
import { Providers } from "@/app/providers"
import { api } from "@/lib/trpc/server"
import { SupportChatbot } from "@/components/SupportChatbot/SupportChatbot"

import { UserInitializer } from "./UserInitializer"

const sarabun = Sarabun({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-sarabun",
})

const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-archivo-black",
})

const getMe = cache(async () => {
  try {
    const initialUser = await api.user.getMe()
    return initialUser
  } catch {
    return null
  }
})

export async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialUser = await getMe()

  return (
    <html
      suppressHydrationWarning
      className={`${sarabun.className} ${archivoBlack.variable}`}
      lang="en"
    >
      {process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID &&
        featureFlags.chatSupportWidget && <CrispChat />}
      <link href="/favicon-vitofarms.svg" rel="icon" type="image/svg+xml" />
      <link
        href="/favicon-vitofarms.svg"
        rel="apple-touch-icon"
        sizes="192x192"
      />
      <meta content="#020817" name="theme-color" />
      <body className="overflow-x-hidden">
        <Providers>
          <UserInitializer initialUser={initialUser} />
          {children}
          <SupportChatbot />
        </Providers>
        <Analytics />
      </body>
      {process.env.NEXT_PUBLIC_APP_ENV === "production" && (
        <Script
          defer
          data-host={process.env.NEXT_PUBLIC_TINYBIRD_DATA_HOST}
          src={process.env.NEXT_PUBLIC_TINYBIRD_SRC}
          data-token={
            process.env.NEXT_PUBLIC_TINYBIRD_ANALYTICS_DASHBOARD_TRACKER_TOKEN
          }
        />
      )}
    </html>
  )
}
