"use client"

import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { ThemeToggle } from "@package/ui/theme-toggle"
import { Typography } from "@package/ui/typography"
import { featureFlags } from "@package/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslation } from "react-i18next"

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
  const { t } = useTranslation("common")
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
        className="mb-4 flex items-center gap-3 text-xl font-semibold lg:hidden"
        href={`/${locale}`}
        onClick={onLinkClick}
      >
        <Logo size="xxl" />
      </Link>
      <section className="flex justify-center">
        {(featureFlags.blog || featureFlags.docs) && (
          <DocsSearch onSearchLinkClick={onLinkClick} />
        )}
      </section>
      <Accordion className="flex size-full flex-col gap-12" type="multiple">
        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">
            {t("navbar.menu")}
          </Typography>
          <Separator />
          {/* <MobileLink
            icon={<Home className="size-5" />}
            links={[{ href: `/${locale}`, text: "Home" }]}
            onClick={onLinkClick}
          /> */}
          <MobileLink
            icon={<span className="size-5 text-lg">🐔</span>}
            links={[
              {
                href: `${url}${locale}/signup`,
                text: t("navbar.sellFlock"),
              },
            ]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<span className="size-5 text-lg">🛒</span>}
            links={[
              { href: `${url}${locale}/signup`, text: t("navbar.orderNow") },
            ]}
            onClick={onLinkClick}
          />
          {featureFlags.blog && (
            <MobileLink
              icon={<span className="size-5 text-lg">📰</span>}
              links={[{ href: `/${locale}/blog`, text: t("blog") }]}
              onClick={onLinkClick}
            />
          )}
          {featureFlags.docs && (
            <MobileLink
              icon={<span className="size-5 text-lg">📚</span>}
              iconTitle={t("docs")}
              links={docsLinks}
              onClick={onLinkClick}
            />
          )}
          <MobileLink
            icon={<span className="size-5 text-lg">📈</span>}
            links={[
              {
                href: `/${locale}/farm-management`,
                text: t("navbar.farmManagement"),
              },
            ]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<span className="size-5 text-lg">💰</span>}
            links={[{ href: `/${locale}/pricing`, text: t("navbar.pricing") }]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<span className="size-5 text-lg">🤝</span>}
            links={[
              { href: `/${locale}/partnership`, text: t("navbar.partnership") },
            ]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<span className="size-5 text-lg">📖</span>}
            links={[
              {
                href: `/${locale}/how-to-use-vitofarms`,
                text: t("navbar.howToUse"),
              },
            ]}
            onClick={onLinkClick}
          />
        </section>

        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">
            {t("navbar.account")}
          </Typography>
          <Separator />
          <MobileLink
            icon={<span className="size-5 text-lg">🔐</span>}
            links={[{ href: `${url}${locale}/signin`, text: t("signin") }]}
            onClick={onLinkClick}
          />
          <MobileLink
            icon={<span className="size-5 text-lg">➕</span>}
            links={[{ href: `${url}${locale}/signup`, text: t("signup") }]}
            onClick={onLinkClick}
          />
        </section>
        {featureFlags.themeToggle && (
          <section className="flex flex-col gap-2">
            <Typography className="text-muted-foreground">
              {t("navbar.theme")}
            </Typography>
            <Separator />
            <ThemeToggle />
          </section>
        )}
      </Accordion>
    </nav>
  )
}
