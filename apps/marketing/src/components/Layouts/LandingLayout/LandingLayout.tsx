/*eslint-disable  import/order */
import dynamic from "next/dynamic"
import { docs } from "@/lib/fuma"
import { MarketingAnnouncementBanner } from "@/components/Layouts/LandingLayout/MarketingAnnouncementBanner"

// Navbar uses client-side i18n language detection; disable SSR to avoid hydration text mismatches.
const Navbar = dynamic(
  () => import("@/components/Misc/Navbar/Navbar").then((mod) => mod.Navbar),
  { ssr: false, loading: () => null }
)

// Footer uses client-side i18n language detection; disable SSR to avoid hydration text mismatches.
const Footer = dynamic(
  () => import("@/components/Misc/Footer/Footer").then((mod) => mod.Footer),
  { ssr: false, loading: () => null }
)

type LandingLayoutProps = {
  children: React.ReactNode
}

export function LandingLayout({ children }: LandingLayoutProps) {
  const docsPageTree = docs.pageTree.children.filter(
    (node) => node.type === "folder" || node.type === "page"
  )

  return (
    <section>
      <MarketingAnnouncementBanner />
      {/* Spacer to push navbar below fixed banner */}
      <div
        id="announcement-banner-spacer"
        style={{
          height: "var(--announcement-banner-height, 0px)",
          margin: 0,
          padding: 0,
          flexShrink: 0,
        }}
      />
      <Navbar docsPageTree={docsPageTree} />
      <main>{children}</main>
      <Footer />
    </section>
  )
}
