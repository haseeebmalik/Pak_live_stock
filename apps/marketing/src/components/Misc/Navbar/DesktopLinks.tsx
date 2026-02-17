/* eslint-disable react/jsx-sort-props */
"use client"

import { cn, featureFlags } from "@package/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslation } from "react-i18next"

import { getLocaleFromPath } from "@/lib/locale"

type LinksProps = {
  className?: string
  onLinkClick?: () => void
}

export function DesktopLinks({ className, onLinkClick }: LinksProps) {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)
  const { t } = useTranslation("common")

  const getAppBaseUrl = () => {
    const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
    if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
      url.hostname = `app.${url.hostname}`
    }
    return url.toString()
  }

  return (
    <section
      className={cn("flex flex-row items-center gap-4 lg:gap-6", className)}
    >
      {/* <Link
        href={`/${locale}`}
        className={cn("text-muted-foreground hover:text-foreground text-sm font-medium transition-colors", {
          "text-foreground font-bold":
            pathname === `/${locale}` || pathname === `/${locale}/`,
        })}
        onClick={onLinkClick}
      >
        Home
      </Link> */}

      {/* Become Seller Link (go to app signup) */}
      <a
        className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`${getAppBaseUrl()}${locale}/signup`}
        onClick={onLinkClick}
      >
        {t("navbar.sellFlock")}
      </a>

      {/* Become Buyer Link (also go to app signup) */}
      <a
        className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href={`${getAppBaseUrl()}${locale}/signup`}
        onClick={onLinkClick}
      >
        {t("navbar.orderNow")}
      </a>

      {featureFlags.blog && (
        <Link
          href={`/${locale}/blog`}
          className={cn(
            "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
            {
              "text-foreground font-bold": pathname.startsWith(
                `/${locale}/blog`
              ),
            }
          )}
          onClick={onLinkClick}
        >
          {t("blog")}
        </Link>
      )}
      {featureFlags.docs && (
        <Link
          href={`/${locale}/docs`}
          className={cn(
            "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
            {
              "text-foreground font-bold": pathname.startsWith(
                `/${locale}/docs`
              ),
            }
          )}
          onClick={onLinkClick}
        >
          {t("docs")}
        </Link>
      )}

      {/* Farm Management Link */}
      <Link
        href={`/${locale}/farm-management`}
        className={cn(
          "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
          {
            "text-foreground font-bold": pathname.startsWith(
              `/${locale}/farm-management`
            ),
          }
        )}
        onClick={onLinkClick}
      >
        {t("navbar.farmManagement")}
      </Link>

      {/* Pricing Link */}
      <Link
        href={`/${locale}/pricing`}
        className={cn(
          "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
          {
            "text-foreground font-bold": pathname.startsWith(
              `/${locale}/pricing`
            ),
          }
        )}
        onClick={onLinkClick}
      >
        {t("navbar.pricing")}
      </Link>

      {/* Partnership Link */}
      <Link
        href={`/${locale}/partnership`}
        className={cn(
          "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
          {
            "text-foreground font-bold": pathname.startsWith(
              `/${locale}/partnership`
            ),
          }
        )}
        onClick={onLinkClick}
      >
        {t("navbar.partnership")}
      </Link>

      {/* How to Use Link */}
      <Link
        href={`/${locale}/how-to-use-vitofarms`}
        className={cn(
          "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
          {
            "text-foreground font-bold": pathname.startsWith(
              `/${locale}/how-to-use-vitofarms`
            ),
          }
        )}
        onClick={onLinkClick}
      >
        {t("navbar.howToUse")}
      </Link>
    </section>
  )
}
