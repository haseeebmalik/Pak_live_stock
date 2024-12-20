"use client"

import { usePathname } from "next/navigation"

import { FooterNav } from "./FooterNav"

export function FooterMenu() {
  const path = usePathname()
  const isOnHomePage = path === "/"
  return (
    <section className="flex flex-col justify-center gap-4  ">
      <section className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-20 ">
        <FooterNav
          title="Contact"
          links={[
            { href: "mailto:support@acme.com", title: "support@acme.com" },
          ]}
        />
        <FooterNav
          title="Help"
          links={[
            { href: `${isOnHomePage ? "" : "/"}#faq-section`, title: "FAQ" },
          ]}
        />
        <FooterNav
          title="Legal"
          links={[
            { href: "/legal/terms-of-service", title: "Terms of Service" },
            { href: "/legal/privacy-policy", title: "Privacy Policy" },
          ]}
        />
      </section>
    </section>
  )
}
