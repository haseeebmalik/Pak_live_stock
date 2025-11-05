"use client"

import { Button } from "@package/ui/button"
import { cn } from "@package/utils"
import { usePathname } from "next/navigation"

import type { PageTree } from "fumadocs-core/server"

// import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { MobileSheet } from "@/components/Misc/Navbar/MobileSheet"
import { getLocaleFromPath } from "@/lib/locale"

import { DesktopLinks } from "./DesktopLinks"

type NavbarProps = {
  docsPageTree: PageTree.Node[]
}

export function Navbar({ docsPageTree }: NavbarProps) {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)

  const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)

  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    url.hostname = `app.${url.hostname}`
  }

  return (
    <section className="sticky top-0 z-50 h-16 border-b bg-background">
      <header className="container flex h-full items-center justify-between gap-4">
        <nav className="hidden flex-col gap-6 text-lg font-medium lg:flex lg:flex-row lg:items-center lg:gap-6 lg:text-sm">
          <DesktopLinks />
        </nav>
        <MobileSheet docsPageTree={docsPageTree} />
        <div className="flex items-center gap-4 lg:ml-auto lg:gap-4">
          {/* <section className="hidden gap-4 lg:flex">
            {(featureFlags.blog || featureFlags.docs) && <DocsSearch />}
            {featureFlags.themeToggle && <ThemeToggle />}
          </section> */}
          {/** Language switcher temporarily hidden */}
          {/** <LanguageSwitcher /> */}
          <Button
            asChild
            variant="outline"
            className={cn(
              "w-fit lg:block border-orange-300 text-orange-700 hover:bg-orange-50"
            )}
          >
            <a href={`${url}${locale}/signin`}>Sign in</a>
          </Button>
          <Button
            asChild
            className={cn(
              "w-fit lg:block bg-orange-600 text-white hover:bg-orange-700 shadow"
            )}
          >
            <a href={`${url}${locale}/signup`}>Sign up</a>
          </Button>
        </div>
      </header>
    </section>
  )
}
