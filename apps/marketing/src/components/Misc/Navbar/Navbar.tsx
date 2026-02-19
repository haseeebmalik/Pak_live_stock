/*eslint-disable react/jsx-sort-props*/
"use client"

import { Button } from "@package/ui/button"
import { Logo } from "@package/ui/logo"
import { cn } from "@package/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslation } from "react-i18next"

import type { PageTree } from "fumadocs-core/server"

import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { MobileSheet } from "@/components/Misc/Navbar/MobileSheet"
import { getLocaleFromPath } from "@/lib/locale"

import { DesktopLinks } from "./DesktopLinks"

type NavbarProps = {
  docsPageTree: PageTree.Node[]
}

export function Navbar({ docsPageTree }: NavbarProps) {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)
  const { t } = useTranslation("common")

  const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)

  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    url.hostname = `app.${url.hostname}`
  }

  return (
    <section
      className="sticky z-50 h-20 border-b bg-background lg:h-24"
      style={{
        top: "var(--announcement-banner-height, 0px)",
      }}
    >
      <header className="container flex h-full items-center justify-between gap-4">
        {/* Logo - always visible */}
        <Link className="flex items-center" href={`/${locale}`}>
          <Logo size="xxxl" className="[&>img]:h-20 lg:[&>img]:h-24" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex lg:max-w-2xl lg:flex-1 lg:justify-center">
          <DesktopLinks />
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 lg:flex">
          {/* <section className="hidden gap-4 lg:flex">
            {(featureFlags.blog || featureFlags.docs) && <DocsSearch />}
            {featureFlags.themeToggle && <ThemeToggle />}
          </section> */}
          <LanguageSwitcher />
          <Button
            asChild
            variant="outline"
            className={cn(
              "w-fit border-orange-300 text-orange-700 hover:bg-orange-50"
            )}
          >
            <a href={`${url}${locale}/signin`}>{t("signin")}</a>
          </Button>
          <Button
            asChild
            className={cn(
              "w-fit bg-orange-600 text-white hover:bg-orange-700 shadow"
            )}
          >
            <a href={`${url}${locale}/signup`}>{t("signup")}</a>
          </Button>
        </div>

        {/* Mobile: language switcher + hamburger menu on the right */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher />
          <MobileSheet docsPageTree={docsPageTree} />
        </div>
      </header>
    </section>
  )
}
