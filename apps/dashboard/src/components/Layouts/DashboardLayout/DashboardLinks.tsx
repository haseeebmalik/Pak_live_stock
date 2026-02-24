/* eslint-disable react/jsx-sort-props */
"use client"

import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { Typography } from "@package/ui/typography"
import Link from "next/link"
import { useTranslation } from "react-i18next"

import { Authorization } from "@/components/Misc"
import { useLocale } from "@/hooks/useLocale"

import { DashboardLink } from "./DashboardLink"

const icon = (emoji: string) => (
  <span className="size-5 text-lg" aria-hidden>
    {emoji}
  </span>
)

type LinksProps = {
  onLinkClick?: () => void
}

export function DashboardLinks({ onLinkClick }: LinksProps) {
  const { locale } = useLocale()
  const { t } = useTranslation("common")
  const base = `/${locale}`

  return (
    <nav className="flex h-full flex-col content-between gap-2 text-base font-medium lg:items-start lg:px-4 lg:font-medium">
      <Link
        className="mb-4 flex items-center gap-3 text-xl font-semibold lg:hidden"
        href={base}
        onClick={onLinkClick}
      >
        <Logo size="xxl" />
      </Link>
      <Accordion
        collapsible
        className="flex size-full flex-col gap-8"
        type="single"
      >
        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">{t("main")}</Typography>
          <Separator />
          <DashboardLink
            icon={icon("🏠")}
            links={[{ href: base, text: t("dashboard") }]}
            onClick={onLinkClick}
          />
          <Authorization allowedRoles={["CLIENT"]}>
            <DashboardLink
              icon={icon("📦")}
              iconTitle={t("orders")}
              itemNumber={1}
              links={[
                {
                  href: `${base}/client/orders/all`,
                  text: t("myOrders"),
                },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
          <Authorization allowedRoles={["SELLER"]}>
            <DashboardLink
              icon={icon("📦")}
              iconTitle={t("orders")}
              itemNumber={2}
              links={[
                {
                  href: `${base}/seller/orders/all`,
                  text: t("myOrders"),
                },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
          <Authorization allowedRoles={["SELLER"]}>
            <DashboardLink
              icon={icon("🐔")}
              iconTitle={t("farms")}
              itemNumber={3}
              links={[
                { href: `${base}/seller/farms/all`, text: t("myFarms") },
                { href: `${base}/seller/farms/new`, text: t("createFarm") },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
          <Authorization allowedRoles={["SELLER"]}>
            <DashboardLink
              icon={icon("📝")}
              iconTitle={t("notes")}
              itemNumber={4}
              links={[
                {
                  href: `${base}/seller/farm-notes`,
                  text: t("notes"),
                },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
        </section>

        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">
            {t("account")}
          </Typography>
          <Separator />
          <Authorization allowedRoles={["ADMIN"]}>
            <DashboardLink
              icon={icon("🛡️")}
              iconTitle={t("admin")}
              itemNumber={1}
              links={[
                { href: `${base}/admin`, text: t("overview") },
                { href: `${base}/admin/users`, text: t("users") },
                { href: `${base}/admin/orders`, text: t("orders") },
                { href: `${base}/admin/farms`, text: t("farms") },
                {
                  href: `${base}/admin/payment-cycles`,
                  text: t("paymentCycles"),
                },
                {
                  href: `${base}/admin/referral-payments`,
                  text: t("referralPayments"),
                },
                {
                  href: `${base}/admin/referral-earnings`,
                  text: t("referralEarnings"),
                },
                {
                  href: `${base}/admin/support`,
                  text: t("customerSupport"),
                },
                {
                  href: `${base}/admin/order-reports`,
                  text: t("orderReports"),
                },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
          <DashboardLink
            icon={icon("👤")}
            links={[{ href: `${base}/profile`, text: t("profile") }]}
            onClick={onLinkClick}
          />
        </section>
      </Accordion>
    </nav>
  )
}
