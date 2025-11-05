"use client"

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

  const defaultRedirectToSignin = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}signin`
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:col-span-3 lg:gap-12">
      <FooterFeatures />
      <FooterNav
        title="For Business"
        links={[
          {
            href: "/become-buyer",
            title: "Become a Buyer",
            onClick: defaultRedirectToSignin,
          },
          {
            href: "/become-seller",
            title: "Become a Seller",
            onClick: defaultRedirectToSignin,
          },
          { href: "/partnership", title: "Partnership" },
        ]}
      />
      <FooterNav
        title="Support"
        links={[
          { href: "/faq", title: "FAQ" },

          { href: "/contact", title: "Contact Support" },

          { href: "/legal/terms-of-service", title: "Terms of Service" },
          { href: "/legal/privacy-policy", title: "Privacy Policy" },
        ]}
      />
    </div>
  )
}
