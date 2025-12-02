import type { Metadata } from "next"

// import { CarouselAutoScroll } from "./_components/CarouselAutoScroll/CarouselAutoScroll"
// import { CTASection } from "./_components/CTASection/CTASection"
// import { DemoSection } from "./_components/DemoSection/DemoSection"
// import { FAQSection } from "./_components/FAQSection/FAQSection"
// import { FeatureSectionGrid } from "./_components/FeatureSectionGrid/FeatureSectionGrid"
// import { FeaturesSection } from "./_components/FeaturesSection/FeaturesSection"
// import { FeaturesSectionSmall } from "./_components/FeaturesSectionSmall/FeaturesSectionSmall"
// import { HeroSection } from "./_components/HeroSection/HeroSection"
// import { PainSection } from "./_components/PainSection/PainSection"
// import { PricingSection } from "./_components/PricingSection/PricingSection"
// import { SocialProofSection } from "./_components/SocialProofSection/SocialProofSection"
import { SupportChatbot } from "@/components/SupportChatbot"

import { MarketplaceHero } from "./_components/MarketplaceHero/MarketplaceHero"
import { MarketplaceOrdersFeed } from "./_components/MarketplaceOrdersFeed/MarketplaceOrdersFeed"
import { OrdersLaunchTimer } from "./_components/OrdersLaunchTimer/OrdersLaunchTimer"
import { PartnerBanner } from "./_components/PartnerBanner/PartnerBanner"
import { InstallPwaBanner } from "../../_components/InstallPwaBanner/InstallPwaBanner"

export const metadata: Metadata = {
  title: "VitoFarms | Poultry Marketplace ",
  description:
    "Pakistan’s No.1 B2B Poultry marketplace to place bulk orders for live chicken and receive competitive offers from verified Frams.",
}

export default function LandingPage() {
  // Orders launch date: January 1, 2026 at 12:00 AM
  const launchDate = new Date("2026-01-01T00:00:00")

  return (
    <>
      <section className="container mx-auto space-y-8 p-4">
        <InstallPwaBanner />
        <PartnerBanner />
        <OrdersLaunchTimer launchDate={launchDate} />
        <MarketplaceHero />
        <MarketplaceOrdersFeed />
      </section>
      <SupportChatbot />
    </>
  )
}
