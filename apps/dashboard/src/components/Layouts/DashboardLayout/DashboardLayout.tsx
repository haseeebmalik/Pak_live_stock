/* eslint-disable tailwindcss/classnames-order, import/order, sort-imports*/
import dynamic from "next/dynamic"

import { BuyerOrderNowButton } from "@/components/Misc/BuyerOrderNowButton"
import { SellerStartSellingButton } from "@/components/Misc/SellerStartSellingButton"
import { SupportFooter } from "@/components/Misc/SupportFooter"

// DashboardHeader uses client-side i18n; disable SSR to avoid hydration text mismatches.
const DashboardHeader = dynamic(
  () =>
    import("./DashboardHeader").then((mod) => ({
      default: mod.DashboardHeader,
    })),
  { ssr: false, loading: () => null }
)

// DashboardSideNav uses DashboardLinks with client-side i18n; disable SSR to avoid hydration text mismatches.
const DashboardSideNav = dynamic(
  () =>
    import("./DashboardSideNav").then((mod) => ({
      default: mod.DashboardSideNav,
    })),
  { ssr: false, loading: () => null }
)

// Dynamically import TranslatedAnnouncementBanner with SSR disabled to prevent hydration errors
const TranslatedAnnouncementBanner = dynamic(
  () =>
    import("./TranslatedAnnouncementBanner").then((mod) => ({
      default: mod.TranslatedAnnouncementBanner,
    })),
  {
    ssr: false,
    loading: () => null,
  }
)

// Dynamically import InstallPwaBanner with SSR disabled to prevent hydration errors
const InstallPwaBanner = dynamic(
  () =>
    import("@/components/InstallPwaBanner").then((mod) => ({
      default: mod.InstallPwaBanner,
    })),
  {
    ssr: false,
    loading: () => null,
  }
)

// Dynamically import PushNotificationBanner with SSR disabled to prevent hydration errors
const PushNotificationBanner = dynamic(
  () =>
    import("@/components/PushNotificationBanner").then((mod) => ({
      default: mod.PushNotificationBanner,
    })),
  {
    ssr: false,
    loading: () => null,
  }
)

type DashboardLayoutProps = {
  children: React.ReactNode
  hideSideMenu?: boolean
}

export function DashboardLayout({
  children,
  hideSideMenu,
}: DashboardLayoutProps) {
  return (
    <div className="flex flex-col overflow-x-hidden min-h-dynamic-screen">
      <TranslatedAnnouncementBanner />
      {/* Spacer to push header below fixed banner */}
      <div
        id="announcement-banner-spacer"
        style={{
          height: "var(--announcement-banner-height, 0px)",
          margin: 0,
          padding: 0,
          flexShrink: 0,
        }}
      />
      <DashboardHeader />
      {/* Floating CTAs for buyer and seller dashboards */}
      <BuyerOrderNowButton />
      <SellerStartSellingButton />

      {/* <div className="container flex flex-1 flex-col gap-12 px-4 pb-8 lg:flex-row"> */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {!hideSideMenu && (
          <aside className="sticky top-[89px] hidden h-[calc(100dvh-150px)] w-[200px] flex-col self-start lg:flex">
            <DashboardSideNav />
          </aside>
        )}
        <main
          className={`flex w-full flex-1 flex-col overflow-hidden ${hideSideMenu ? "" : "lg:ml-auto"}`}
        >
          <div className="container mx-auto px-4 pt-4 pb-2">
            <InstallPwaBanner />
            <PushNotificationBanner />
          </div>
          {children}
        </main>
      </div>

      {/* Shared support footer (mirrors marketing Support section) */}
      <SupportFooter />
    </div>
  )
}
