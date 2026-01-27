"use client"

import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { ThemeToggle } from "@package/ui/theme-toggle"
import { Typography } from "@package/ui/typography"
import { featureFlags } from "@package/utils"
import {
  BookText,
  DollarSign,
  Handshake,
  LogIn,
  Newspaper,
  Store,
  UserRoundPlus,
  Users,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import type { Link as MobileNodeLink } from "./MobileLink"
import type { PageTree } from "fumadocs-core/server"

import { DocsSearch } from "@/components/Elements"
import { getLocaleFromPath } from "@/lib/locale"

import { MobileLink } from "./MobileLink"

type LinksProps = {
  onLinkClick?: () => void
  docsPageTree: PageTree.Node[]
  //
}

export function MobileLinks({ onLinkClick, docsPageTree }: LinksProps) {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)
  const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)

  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    url.hostname = `app.${url.hostname}`
  }

  function mapNodes(pageTree: PageTree.Node[]): MobileNodeLink[] {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    return pageTree.map((node) => {
      if (node.type === "page") {
        return {
          href: node.url ? `/${locale}${node.url}` : undefined,
          text: node.name,
        }
      }
      //

      if (node.type === "folder") {
        return {
          href: node.index?.url ? `/${locale}${node.index.url}` : undefined,
          text: node.name,
          children: mapNodes(node.children),
        }
      }
    })
  }

  const docsLinks = mapNodes(docsPageTree)

  return (
    <nav className="flex h-full flex-col content-between gap-2 pb-4 text-base font-medium lg:items-start lg:px-4 lg:font-medium">
      <Link
        className="mb-4 flex items-center gap-2 text-lg font-semibold lg:hidden"
        href={`/${locale}`}
        onClick={onLinkClick}
      >
        <Logo size="lg" />
      </Link>
      <section className="flex justify-center">
        {(featureFlags.blog || featureFlags.docs) && (
          <DocsSearch onSearchLinkClick={onLinkClick} />
        )}
      </section>
      <Accordion className="flex size-full flex-col gap-12" type="multiple">
        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">Menu</Typography>
          <Separator />
          {/* <MobileLink
            icon={<Home className="size-5" />}
            links={[{ href: `/${locale}`, text: "Home" }]}
            onClick={onLinkClick}
          /> */}
          <MobileLink
            icon={<Store className="size-5" />}
            links={[{ href: `${url}${locale}/signup`, text: "Sell Flock" }]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<Users className="size-5" />}
            links={[{ href: `${url}${locale}/signup`, text: "Order Now" }]}
            onClick={onLinkClick}
          />
          {featureFlags.blog && (
            <MobileLink
              icon={<Newspaper className="size-5" />}
              links={[{ href: `/${locale}/blog`, text: "Blog" }]}
              onClick={onLinkClick}
            />
          )}
          {featureFlags.docs && (
            <MobileLink
              icon={<BookText className="size-5" />}
              iconTitle="Docs"
              links={docsLinks}
              onClick={onLinkClick}
            />
          )}
          <MobileLink
            icon={<DollarSign className="size-5" />}
            links={[{ href: `/${locale}/pricing`, text: "Pricing" }]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<Handshake className="size-5" />}
            links={[{ href: `/${locale}/partnership`, text: "Partnership" }]}
            onClick={onLinkClick}
          />
        </section>

        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">Account</Typography>
          <Separator />
          <MobileLink
            icon={<LogIn className="size-5" />}
            links={[{ href: `${url}${locale}/signin`, text: "Sign in" }]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<UserRoundPlus className="size-5" />}
            links={[{ href: `${url}${locale}/signup`, text: "Sign up" }]}
            onClick={onLinkClick}
          />
        </section>
        {featureFlags.themeToggle && (
          <section className="flex flex-col gap-2">
            <Typography className="text-muted-foreground">Theme</Typography>
            <Separator />
            <ThemeToggle />
          </section>
        )}
      </Accordion>
    </nav>
  )
}
