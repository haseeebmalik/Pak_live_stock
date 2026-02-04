/* eslint-disable import/order, sort-imports */
"use client"

import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import {
  FREE_ORDERS_ON_SIGNUP,
  FREE_ORDERS_AFTER_EVERY_X_COMPLETED,
  FREE_ORDERS_REWARD_COUNT,
  BUYER_SERVICE_FEE,
  SELLER_SERVICE_FEE,
} from "@package/utils"
import type { Announcement } from "@/components/AnnouncementBanner"
import { AnnouncementBanner } from "@/components/AnnouncementBanner"
import { getMarketingUrl } from "@/lib/marketing-url"
import { useLocale } from "@/hooks/useLocale"

export function TranslatedAnnouncementBanner() {
  const { t } = useTranslation("common")
  const { locale } = useLocale()
  const partnershipHref = useMemo(() => {
    const base = getMarketingUrl().replace(/\/$/, "")
    return `${base}/${locale}/partnership`
  }, [locale])

  const announcements: Announcement[] = useMemo(
    () => [
      {
        id: "buyer-1",
        message: t("banners.announcements.buyer1", {
          count: FREE_ORDERS_ON_SIGNUP,
        }),
        type: "info" as const,
        roles: ["CLIENT"],
      },
      {
        id: "buyer-2",
        message: t("banners.announcements.buyer2", {
          rewardCount: FREE_ORDERS_REWARD_COUNT,
          everyX: FREE_ORDERS_AFTER_EVERY_X_COMPLETED,
        }),
        type: "info" as const,
        roles: ["CLIENT"],
      },
      {
        id: "buyer-3",
        message: t("banners.announcements.buyer3", { fee: BUYER_SERVICE_FEE }),
        type: "info" as const,
        roles: ["CLIENT"],
      },
      {
        id: "buyer-4",
        message: t("banners.announcements.buyer4"),
        type: "info" as const,
        roles: ["CLIENT"],
      },
      {
        id: "seller-1",
        message: t("banners.announcements.seller1"),
        type: "info" as const,
        roles: ["SELLER", "ADMIN"],
      },
      {
        id: "seller-2",
        message: t("banners.announcements.seller2"),
        type: "success" as const,
        roles: ["SELLER", "ADMIN"],
      },
      {
        id: "seller-3",
        message: t("banners.announcements.seller3"),
        type: "info" as const,
        roles: ["SELLER", "ADMIN"],
      },
      {
        id: "seller-4",
        message: t("banners.announcements.seller4", {
          fee: SELLER_SERVICE_FEE,
        }),
        type: "success" as const,
        roles: ["SELLER", "ADMIN"],
      },
      {
        id: "all-1",
        message: t("banners.announcements.all1"),
        type: "warning" as const,
      },
      {
        id: "partnership",
        message: t("banners.announcements.partnership"),
        type: "success" as const,
        link: {
          href: partnershipHref,
          text: t("banners.announcements.partnershipButton"),
        },
      },
    ],
    [
      t,
      partnershipHref,
      FREE_ORDERS_ON_SIGNUP,
      FREE_ORDERS_REWARD_COUNT,
      FREE_ORDERS_AFTER_EVERY_X_COMPLETED,
      BUYER_SERVICE_FEE,
      SELLER_SERVICE_FEE,
    ]
  )

  return (
    <AnnouncementBanner
      announcements={announcements}
      duration={10000}
      showCloseButton={true}
    />
  )
}
