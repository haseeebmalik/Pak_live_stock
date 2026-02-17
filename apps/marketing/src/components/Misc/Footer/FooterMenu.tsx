"use client"

import { usePathname } from "next/navigation"
import { useTranslation } from "react-i18next"

import { FooterFeatures } from "./FooterFeatures"
import { FooterNav } from "./FooterNav"

export function FooterMenu() {
  const { t } = useTranslation("common")
  const getAppBaseUrl = () => {
    const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
    if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
      url.hostname = `app.${url.hostname}`
    }
    return url.toString()
  }

  const pathname = usePathname()
  const locale = pathname.split("/")[1] || "en"

  const defaultRedirectToSignup = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}${locale}/signup`
  }

  const openSupportChat = () => {
    if (typeof window === "undefined") return

    window.dispatchEvent(new CustomEvent("open-support-chat"))
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:col-span-4 lg:gap-12">
      <FooterFeatures />
      <FooterNav
        title={t("footer.business.title")}
        links={[
          {
            href: "/become-buyer",
            title: t("footer.business.becomeBuyer"),
            onClick: defaultRedirectToSignup,
          },
          {
            href: "/become-seller",
            title: t("footer.business.becomeSeller"),
            onClick: defaultRedirectToSignup,
          },
          { href: `/${locale}/partnership`, title: t("navbar.partnership") },
        ]}
      />
      <FooterNav
        title={t("footer.support.title")}
        links={[
          {
            href: `/${locale}/how-to-use-vitofarms`,
            title: t("footer.support.howToUse"),
          },
          { href: `/${locale}/faq`, title: t("faq") },
          { href: `/${locale}/pricing`, title: t("footer.support.pricing") },
          {
            href: "/contact",
            title: t("footer.support.contactUs"),
            onClick: openSupportChat,
          },
          {
            href: `/${locale}/legal/terms-of-service`,
            title: t("footer.support.termsOfService"),
          },
          {
            href: `/${locale}/legal/privacy-policy`,
            title: t("footer.support.privacyPolicy"),
          },
          {
            href: `/${locale}/legal/return-refund-policy`,
            title: t("footer.support.returnRefundPolicy"),
          },
          {
            href: `/${locale}/legal/shipping-service-policy`,
            title: t("footer.support.shippingServicePolicy"),
          },
        ]}
      />
    </div>
  )
}
