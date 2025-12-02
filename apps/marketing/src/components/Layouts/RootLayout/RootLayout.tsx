import { CrispChat } from "@package/crisp"
import { featureFlags } from "@package/utils"
import { Analytics } from "@vercel/analytics/react"
import { Archivo_Black, Sarabun } from "next/font/google"
import Script from "next/script"

import { Providers } from "@/app/providers"
import { LandingLayout } from "@/components/Layouts/LandingLayout/LandingLayout"
import { SupportChatbot } from "@/components/SupportChatbot"

import "@/app/globals.css"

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

export function RootLayout({ children }: { children: React.ReactNode }) {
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
      <body>
        <Providers>
          <LandingLayout>
            {children}
            <SupportChatbot />
          </LandingLayout>
        </Providers>
        <Analytics />
      </body>
      {/* <!-- Pixel Code for tinybird analytics --> */}
      {process.env.NEXT_PUBLIC_APP_ENV === "production" && (
        <Script
          defer
          data-host={process.env.NEXT_PUBLIC_TINYBIRD_DATA_HOST}
          src={process.env.NEXT_PUBLIC_TINYBIRD_SRC}
          data-token={
            process.env.NEXT_PUBLIC_TINYBIRD_ANALYTICS_MARKETING_TRACKER_TOKEN
          }
        />
      )}
    </html>
  )
}
