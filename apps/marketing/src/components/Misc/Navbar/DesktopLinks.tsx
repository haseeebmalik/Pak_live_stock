"use client"

import { Logo } from "@package/ui/logo"
import { cn, featureFlags } from "@package/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { getLocaleFromPath } from "@/lib/locale"

type LinksProps = {
  className?: string
  onLinkClick?: () => void
}

export function DesktopLinks({ className, onLinkClick }: LinksProps) {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)

  return (
    <section
      className={cn(
        "h-full flex flex-col gap-4 lg:gap-8 lg:flex-row lg:items-center",
        className
      )}
    >
      <Link
        className="flex items-center gap-2 text-lg font-semibold lg:text-base"
        href={`/${locale}`}
        onClick={onLinkClick}
      >
        <Logo />
        <span className="sr-only">Acme</span>
      </Link>
      <Link
        href={`/${locale}`}
        className={cn("text-muted-foreground hover:text-foreground text-lg", {
          "text-foreground font-bold":
            pathname === `/${locale}` || pathname === `/${locale}/`,
        })}
        onClick={onLinkClick}
      >
        Home
      </Link>
      {featureFlags.blog && (
        <Link
          href={`/${locale}/blog`}
          className={cn("text-muted-foreground hover:text-foreground text-lg", {
            "text-foreground font-bold": pathname.startsWith(`/${locale}/blog`),
          })}
          onClick={onLinkClick}
        >
          Blog
        </Link>
      )}
      {featureFlags.docs && (
        <Link
          href={`/${locale}/docs`}
          className={cn("text-muted-foreground hover:text-foreground text-lg", {
            "text-foreground font-bold": pathname.startsWith(`/${locale}/docs`),
          })}
          onClick={onLinkClick}
        >
          Docs
        </Link>
      )}
    </section>
  )
}
