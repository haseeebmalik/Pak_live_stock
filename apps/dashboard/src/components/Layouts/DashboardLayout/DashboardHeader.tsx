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
import { ChevronDownIcon, PackageIcon, Plus, Warehouse } from "lucide-react"
import Link from "next/link"

// import { LanguageSwitcher } from "@/components/LanguageSwitcher"

import { Authorization } from "@/components/Misc"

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
        <Authorization allowedRoles={["CLIENT", "ADMIN"]}>
          <MenuLinkItem href="/client/orders/all">
            <PackageIcon className="mr-2 size-4" /> My Orders
          </MenuLinkItem>
        </Authorization>
        <Authorization allowedRoles={["SELLER", "ADMIN"]}>
          <MenuLinkItem href="/seller/orders/all">
            <PackageIcon className="mr-2 size-4" /> My Orders
          </MenuLinkItem>
        </Authorization>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function FarmsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary">
        Farms <ChevronDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <MenuLinkItem href="/seller/farms/all">
          <Warehouse className="mr-2 size-4" /> My Farms
        </MenuLinkItem>
        <MenuLinkItem href="/seller/farms/new">
          <Plus className="mr-2 size-4" /> Create Farm
        </MenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DashboardHeader() {
  return (
    <header
      className="sticky z-40 border-b bg-background"
      style={{
        top: "var(--announcement-banner-height, 0px)",
        marginTop: 0,
        marginBottom: 0,
      }}
    >
      <div className="container flex h-20 items-center justify-between py-2">
        <Link href="/">
          <Logo size="lg" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          <Link className="transition-colors hover:text-primary" href="/">
            Dashboard
          </Link>
          {/* Show Orders dropdown for all authenticated users; individual items are role-gated */}
          <OrdersMenu />
          <Authorization allowedRoles={["SELLER", "ADMIN"]}>
            <FarmsMenu />
          </Authorization>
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
