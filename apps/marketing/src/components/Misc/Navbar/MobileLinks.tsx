"use client"

import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { ThemeToggle } from "@package/ui/theme-toggle"
import { Typography } from "@package/ui/typography"
import { featureFlags } from "@package/utils"
import { BookText, Home, LogIn, Newspaper, UserRoundPlus } from "lucide-react"
import Link from "next/link"

import type { Link as MobileNodeLink } from "./MobileLink"
import type { PageTree } from "fumadocs-core/server"

import { DocsSearch } from "@/components/Elements"

import { MobileLink } from "./MobileLink"

type LinksProps = {
  onLinkClick?: () => void
  docsPageTree: PageTree.Node[]
}

export function MobileLinks({ onLinkClick, docsPageTree }: LinksProps) {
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
          href: node.url,
          text: node.name,
        }
      }

      if (node.type === "folder") {
        return {
          href: node.index?.url,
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
        href="/"
        onClick={onLinkClick}
      >
        <Logo color="currentColor" />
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
          <MobileLink
            icon={<Home className="size-5" />}
            links={[{ href: "/", text: "Home" }]}
            onClick={onLinkClick}
          />
          {featureFlags.blog && (
            <MobileLink
              icon={<Newspaper className="size-5" />}
              links={[{ href: "/blog", text: "Blog" }]}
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
        </section>

        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">Account</Typography>
          <Separator />
          <MobileLink
            icon={<LogIn className="size-5" />}
            links={[{ href: `${url}signin`, text: "Sign in" }]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<UserRoundPlus className="size-5" />}
            links={[{ href: `${url}signup`, text: "Sign up" }]}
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
