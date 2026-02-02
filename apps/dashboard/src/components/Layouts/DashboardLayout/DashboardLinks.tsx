"use client"

import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { Typography } from "@package/ui/typography"
import { Home, PackageIcon, Shield, User, Warehouse } from "lucide-react"
import Link from "next/link"
import { useTranslation } from "react-i18next"

import { Authorization } from "@/components/Misc"
import { useLocale } from "@/hooks/useLocale"

import { DashboardLink } from "./DashboardLink"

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
        className="mb-4 flex items-center gap-2 text-lg font-semibold lg:hidden"
        href={base}
        onClick={onLinkClick}
      >
        <Logo size="lg" />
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
            icon={<Home className="size-5" />}
            links={[{ href: base, text: t("dashboard") }]}
            onClick={onLinkClick}
          />
          <Authorization allowedRoles={["CLIENT"]}>
            <DashboardLink
              icon={<PackageIcon className="size-5" />}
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
              icon={<PackageIcon className="size-5" />}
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
              icon={<Warehouse className="size-5" />}
              iconTitle={t("farms")}
              itemNumber={3}
              links={[
                { href: `${base}/seller/farms/all`, text: t("myFarms") },
                { href: `${base}/seller/farms/new`, text: t("createFarm") },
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
              icon={<Shield className="size-5" />}
              iconTitle={t("admin")}
              itemNumber={1}
              links={[
                { href: `${base}/admin`, text: t("overview") },
                { href: `${base}/admin/users`, text: t("users") },
                { href: `${base}/admin/orders`, text: t("orders") },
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
            icon={<User className="size-5" />}
            links={[{ href: `${base}/profile`, text: t("profile") }]}
            onClick={onLinkClick}
          />
        </section>
      </Accordion>
    </nav>
  )
}
