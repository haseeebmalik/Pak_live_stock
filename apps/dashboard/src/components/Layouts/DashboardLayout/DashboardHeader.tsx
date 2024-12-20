import { Logo } from "@package/ui/logo"
import { ThemeToggle } from "@package/ui/theme-toggle"
import { featureFlags } from "@package/utils"
import Link from "next/link"

import { DashboardMobileSidebar } from "./DashboardMobileSidebar"
import { UserMenu } from "./UserMenu"

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center justify-between p-4">
        <div className="hidden h-14 items-center px-3 lg:flex lg:h-[60px]">
          <Link href="/">
            <Logo className="w-[30px]" color="currentColor" />
          </Link>
        </div>
        <DashboardMobileSidebar />
        <aside className="flex items-center gap-4">
          {featureFlags.themeToggle && <ThemeToggle />}
          <UserMenu />
        </aside>
      </div>
    </header>
  )
}
