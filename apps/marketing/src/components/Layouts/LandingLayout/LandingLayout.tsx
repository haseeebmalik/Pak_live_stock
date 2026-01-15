/*eslint-disable  import/order */
import dynamic from "next/dynamic"
import { FREE_ORDERS_ON_SIGNUP } from "@package/utils"
import { Footer, Navbar } from "@/components/Misc"
import { docs } from "@/lib/fuma"
import type { Announcement } from "@/components/AnnouncementBanner"

// Dynamically import AnnouncementBanner with SSR disabled to prevent hydration errors
const AnnouncementBanner = dynamic(
  () =>
    import("@/components/AnnouncementBanner").then((mod) => ({
      default: mod.AnnouncementBanner,
    })),
  {
    ssr: false,
    loading: () => null,
  }
)

type LandingLayoutProps = {
  children: React.ReactNode
}

// Example announcements - can be moved to a config file or fetched from API
// These are generic announcements for all visitors (no role filtering)
const defaultAnnouncements: Announcement[] = [
  {
    id: "poultry-transporters-signup",
    message: `🎁 Poultry transporters, sign up now as a buyer and get ${FREE_ORDERS_ON_SIGNUP} free orders. Start with no service fee!`,
    type: "success",
  },
  {
    id: "poultry-farmers-offers",
    message:
      "👨‍🌾 Poultry Farmers, let's start sending offers to the orders listed below.",
    type: "info",
  },
  {
    id: "contact-us",
    message:
      "📞 Need help? Contact us: +923156736069 or hi.vitofarms@gmail.com",
    type: "info",
  },
]

export function LandingLayout({ children }: LandingLayoutProps) {
  const docsPageTree = docs.pageTree.children.filter(
    (node) => node.type === "folder" || node.type === "page"
  )

  return (
    <section>
      <AnnouncementBanner
        announcements={defaultAnnouncements}
        duration={9000}
      />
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
