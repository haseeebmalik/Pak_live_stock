/* eslint-disable import/order */
"use client"

import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useTranslation } from "react-i18next"

import { FREE_ORDERS_ON_SIGNUP } from "@package/utils"

import { getLocaleFromPath } from "@/lib/locale"
import type { Announcement } from "@/components/AnnouncementBanner"

// Render AnnouncementBanner on the client to avoid hydration mismatches with i18n.
const AnnouncementBanner = dynamic(
  () =>
    import("@/components/AnnouncementBanner").then((mod) => ({
      default: mod.AnnouncementBanner,
    })),
  { ssr: false, loading: () => null }
)

export function MarketingAnnouncementBanner() {
  const { t } = useTranslation("common")
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)

  const announcements: Announcement[] = [
    {
      id: "referral-system",
      message: t("marketing.announcement.referral"),
      type: "success",
      link: {
        href: `/${locale}/partnership`,
        text: t("marketing.announcement.referralButton"),
        button: true,
      },
    },
    {
      id: "poultry-transporters-signup",
      message: t("marketing.announcement.signup", {
        freeOrders: FREE_ORDERS_ON_SIGNUP,
      }),
      type: "success",
    },
    {
      id: "poultry-farmers-offers",
      message: t("marketing.announcement.farmers"),
      type: "info",
    },
    {
      id: "contact-us",
      message: t("marketing.announcement.contact"),
      type: "info",
    },
  ]

  return <AnnouncementBanner announcements={announcements} duration={10000} />
}
