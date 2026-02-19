/* eslint-disable import/order, react/jsx-sort-props */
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
import { ChevronDownIcon } from "lucide-react"
import Link from "next/link"
import { useTranslation } from "react-i18next"

import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { useLocale } from "@/hooks/useLocale"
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

function OrdersMenu({ locale }: { locale: string }) {
  const { t } = useTranslation("common")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary">
        {t("orders")} <ChevronDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <Authorization allowedRoles={["CLIENT", "ADMIN"]}>
          <MenuLinkItem href={`/${locale}/client/orders/all`}>
            <span className="mr-2" aria-hidden>
              📦
            </span>
            {t("myOrders")}
          </MenuLinkItem>
        </Authorization>
        <Authorization allowedRoles={["SELLER", "ADMIN"]}>
          <MenuLinkItem href={`/${locale}/seller/orders/all`}>
            <span className="mr-2" aria-hidden>
              📦
            </span>
            {t("myOrders")}
          </MenuLinkItem>
        </Authorization>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function FarmsMenu({ locale }: { locale: string }) {
  const { t } = useTranslation("common")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary">
        {t("farms")} <ChevronDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <MenuLinkItem href={`/${locale}/seller/farms/all`}>
          <span className="mr-2" aria-hidden>
            🐔
          </span>
          {t("myFarms")}
        </MenuLinkItem>
        <MenuLinkItem href={`/${locale}/seller/farms/new`}>
          <span className="mr-2" aria-hidden>
            ➕
          </span>
          {t("createFarm")}
        </MenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DashboardHeader() {
  const { t } = useTranslation("common")
  const { locale } = useLocale()

  return (
    <header
      className="sticky z-40 border-b bg-background"
      style={{
        top: "var(--announcement-banner-height, 0px)",
        marginTop: 0,
        marginBottom: 0,
      }}
    >
      <div className="container flex h-20 items-center justify-between py-2 lg:h-24">
        <Link href={`/${locale}`}>
          <Logo size="xxxl" className="[&>img]:h-20 lg:[&>img]:h-24" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          <Link
            className="transition-colors hover:text-primary"
            href={`/${locale}`}
          >
            {t("dashboard")}
          </Link>
          {/* Show Orders dropdown for all authenticated users; individual items are role-gated */}
          <OrdersMenu locale={locale} />
          <Authorization allowedRoles={["SELLER", "ADMIN"]}>
            <FarmsMenu locale={locale} />
          </Authorization>
          <Authorization allowedRoles={["SELLER", "ADMIN"]}>
            <Link
              className="transition-colors hover:text-primary"
              href={`/${locale}/seller/farm-notes`}
            >
              {t("notes")}
            </Link>
          </Authorization>
        </nav>

        {/* Mobile and Desktop Actions */}
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          {featureFlags.themeToggle && <ThemeToggle />}
          <DashboardMobileSidebar />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
