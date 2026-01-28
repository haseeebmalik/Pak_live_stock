/* eslint-disable tailwindcss/classnames-order, import/order, sort-imports*/
import dynamic from "next/dynamic"

import { DashboardHeader } from "./DashboardHeader"
import { DashboardSideNav } from "./DashboardSideNav"
import { SupportFooter } from "@/components/Misc/SupportFooter"
import { BuyerOrderNowButton } from "@/components/Misc/BuyerOrderNowButton"
import { SellerStartSellingButton } from "@/components/Misc/SellerStartSellingButton"
import {
  FREE_ORDERS_ON_SIGNUP,
  FREE_ORDERS_AFTER_EVERY_X_COMPLETED,
  FREE_ORDERS_REWARD_COUNT,
} from "@package/utils"
import type { Announcement } from "@/components/AnnouncementBanner"
import { SELLER_SERVICE_FEE, BUYER_SERVICE_FEE } from "@package/utils"
// Dynamically import AnnouncementBanner with SSR disabled to prevent hydration errors
const AnnouncementBanner = dynamic(
  () =>
    import("@/components/AnnouncementBanner").then((mod) => ({
      default: mod.AnnouncementBanner,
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

// Example announcements - can be moved to a config file or fetched from API
// Announcements are filtered by role, so buyers (CLIENT) and sellers (SELLER/ADMIN) see different content
const defaultAnnouncements: Announcement[] = [
  // Announcements for buyers (CLIENT)
  {
    id: "buyer-1",
    message: `🎁 Get ${FREE_ORDERS_ON_SIGNUP} free orders on first signup - No service fee, start with free orders!`,
    type: "info" as const,
    roles: ["CLIENT"],
  },

  {
    id: "buyer-2",
    message: `🎯 Pro Tip: Get ${FREE_ORDERS_REWARD_COUNT} free orders after every ${FREE_ORDERS_AFTER_EVERY_X_COMPLETED} completed orders!`,
    type: "info" as const,
    roles: ["CLIENT"],
  },
  {
    id: "buyer-3",
    message: `💳 Transparent pricing: Only Rs.${BUYER_SERVICE_FEE} service fee/order. No hidden charges!`,
    type: "info" as const,
    roles: ["CLIENT"],
  },
  {
    id: "buyer-4",
    message:
      "⚡ Quick tip: Respond to offers quickly and secure your orders faster!",
    type: "info" as const,
    roles: ["CLIENT"],
  },
  // Announcements for sellers (SELLER/ADMIN)
  {
    id: "seller-1",
    message:
      "🏪 Welcome to VitoFarms! Manage your farms and fulfill orders efficiently.",
    type: "info" as const,
    roles: ["SELLER", "ADMIN"],
  },
  {
    id: "seller-2",
    message:
      "🚀 Send offers to unlimited orders and win the best deals! Grow your business today.",
    type: "success" as const,
    roles: ["SELLER", "ADMIN"],
  },
  {
    id: "seller-3",
    message:
      "⚡ Quick tip: Offer good price per kg to increase your order completion rate!",
    type: "info" as const,
    roles: ["SELLER", "ADMIN"],
  },
  {
    id: "seller-4",
    message: `💵 Affordable pricing: Only Rs.${SELLER_SERVICE_FEE} service fee/order.  No hidden charges!`,
    type: "success" as const,
    roles: ["SELLER", "ADMIN"],
  },
  // Announcements for all users
  {
    id: "all-1",
    message: "📞 Need help? Contact us: +923156736069 or hi@vitofarms.com",
    type: "warning" as const,
    // No roles specified = shown to all
  },
]

export function DashboardLayout({
  children,
  hideSideMenu,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-dynamic-screen flex-col overflow-x-hidden">
      <AnnouncementBanner
        announcements={defaultAnnouncements}
        duration={9000}
        showCloseButton={true}
      />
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
