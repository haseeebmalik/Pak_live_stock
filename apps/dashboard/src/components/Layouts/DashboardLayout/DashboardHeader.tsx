"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@package/ui/dropdown-menu"
import { Logo } from "@package/ui/logo"
import { ThemeToggle } from "@package/ui/theme-toggle"
import { featureFlags } from "@package/utils"
import {
  BarChart3Icon,
  ChevronDownIcon,
  PackageIcon,
  ShoppingCartIcon,
} from "lucide-react"
import Link from "next/link"

// import { LanguageSwitcher } from "@/components/LanguageSwitcher"

import { DashboardMobileSidebar } from "./DashboardMobileSidebar"
import { UserMenu } from "./UserMenu"

function MenuLinkItem({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <DropdownMenuItem asChild>
      <Link className="flex items-center" href={href}>
        {children}
      </Link>
    </DropdownMenuItem>
  )
}

function OrdersMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary">
        Orders <ChevronDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <MenuLinkItem href="/client/orders/all">
          <PackageIcon className="mr-2 size-4" /> All Orders
        </MenuLinkItem>
        <MenuLinkItem href="/client/orders/new">
          <ShoppingCartIcon className="mr-2 size-4" /> Create Order
        </MenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center justify-between py-2">
        <Link href="/">
          <Logo />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          <Link className="transition-colors hover:text-primary" href="/">
            Dashboard
          </Link>
          <OrdersMenu />
          <Link
            className="flex items-center gap-1 transition-colors hover:text-primary"
            href="/"
          >
            <BarChart3Icon className="size-4" />
            Analytics
          </Link>
        </nav>

        {/* Mobile and Desktop Actions */}
        <div className="flex items-center gap-2">
          {/** Language switcher temporarily hidden */}
          {/** <LanguageSwitcher /> */}
          {featureFlags.themeToggle && <ThemeToggle />}
          <DashboardMobileSidebar />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
