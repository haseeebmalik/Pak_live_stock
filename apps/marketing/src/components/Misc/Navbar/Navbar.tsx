import { Button } from "@package/ui/button"
import { ThemeToggle } from "@package/ui/theme-toggle"
import { cn, featureFlags } from "@package/utils"

import type { PageTree } from "fumadocs-core/server"

import { DocsSearch } from "@/components/Elements"
import { MobileSheet } from "@/components/Misc/Navbar/MobileSheet"

import { DesktopLinks } from "./DesktopLinks"

type NavbarProps = {
  docsPageTree: PageTree.Node[]
}

export function Navbar({ docsPageTree }: NavbarProps) {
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
          <section className="hidden gap-4 lg:flex">
            {(featureFlags.blog || featureFlags.docs) && <DocsSearch />}
            {featureFlags.themeToggle && <ThemeToggle />}
          </section>
          <Button asChild className={cn("w-fit lg:block")} variant="outline">
            <a href={`${url}signin`}>Sign in</a>
          </Button>
          <Button asChild className={cn("w-fit lg:block")}>
            <a href={`${url}signup`}>Sign up</a>
          </Button>
        </div>
      </header>
    </section>
  )
}
