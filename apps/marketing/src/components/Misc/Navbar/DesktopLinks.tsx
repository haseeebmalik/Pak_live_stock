"use client"

import { Logo } from "@package/ui/logo"
import { cn, featureFlags } from "@package/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"

type LinksProps = {
  className?: string
  onLinkClick?: () => void
}

export function DesktopLinks({ className, onLinkClick }: LinksProps) {
  const currentUrl = usePathname()

  return (
    <section
      className={cn(
        "h-full flex flex-col gap-4 lg:gap-8 lg:flex-row lg:items-center",
        className
      )}
    >
      <Link
        className="flex items-center gap-2 text-lg font-semibold lg:text-base"
        href={"/"}
        onClick={onLinkClick}
      >
        <Logo color="currentColor" />
        <span className="sr-only">Acme</span>
      </Link>
      <Link
        href="/"
        className={cn("text-muted-foreground hover:text-foreground text-lg", {
          "text-foreground font-bold": currentUrl === "/",
        })}
        onClick={onLinkClick}
      >
        Home
      </Link>
      {featureFlags.blog && (
        <Link
          href="/blog"
          className={cn("text-muted-foreground hover:text-foreground text-lg", {
            "text-foreground font-bold": currentUrl === "/blog",
          })}
          onClick={onLinkClick}
        >
          Blog
        </Link>
      )}
      {featureFlags.docs && (
        <Link
          href="/docs"
          className={cn("text-muted-foreground hover:text-foreground text-lg", {
            "text-foreground font-bold": currentUrl === "/docs",
          })}
          onClick={onLinkClick}
        >
          Docs
        </Link>
      )}
    </section>
  )
}
