"use client"

import { usePathname } from "next/navigation"

import { FooterFeatures } from "./FooterFeatures"
import { FooterNav } from "./FooterNav"

export function FooterMenu() {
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
        title="For Business"
        links={[
          {
            href: "/become-buyer",
            title: "Become a Buyer",
            onClick: defaultRedirectToSignup,
          },
          {
            href: "/become-seller",
            title: "Become a Seller",
            onClick: defaultRedirectToSignup,
          },
          { href: "/partnership", title: "Partnership" },
        ]}
      />
      <FooterNav
        title="Support"
        links={[
          { href: "/pricing", title: "Pricing" },
          { href: "/faq", title: "FAQ" },

          {
            href: "/contact",
            title: "Contact Us",
            onClick: openSupportChat,
          },

          { href: "/legal/terms-of-service", title: "Terms of Service" },
          { href: "/legal/privacy-policy", title: "Privacy Policy" },
          {
            href: "/legal/return-refund-policy",
            title: "Return/Refund Policy",
          },
          {
            href: "/legal/shipping-service-policy",
            title: "Shipping/Service Policy",
          },
        ]}
      />
    </div>
  )
}
