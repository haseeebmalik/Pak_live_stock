/* eslint-disable tailwindcss/classnames-order*/
import dynamic from "next/dynamic"

import { DashboardHeader } from "./DashboardHeader"
import { DashboardSideNav } from "./DashboardSideNav"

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
      <DashboardHeader />

      {/* <div className="container flex flex-1 flex-col gap-12 px-4 pb-8 lg:flex-row"> */}
      <div className=" flex flex-1 flex-col  lg:flex-row ">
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
    </div>
  )
}
