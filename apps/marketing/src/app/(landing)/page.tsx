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
import { MarketplaceHero } from "./_components/MarketplaceHero/MarketplaceHero"
import { PartnerBanner } from "./_components/PartnerBanner/PartnerBanner"
import { SupportChatbot } from "../../components/SupportChatbot"
import { MarketplaceOrdersFeed } from "./_components/MarketplaceOrdersFeed/MarketplaceOrdersFeed"

export const metadata: Metadata = {
  title: "Marketplace | Pak Livestock | Dairy & Poultry Marketplace",
  description:
    "Pakistan’s No.1 B2B livestock marketplace to place bulk orders for chicks, eggs, and milk and receive competitive bids from verified sellers.",
}

export default function LandingPage() {
  return (
    <>
      <section className="container mx-auto space-y-8 p-4">
        <PartnerBanner />
        <MarketplaceHero />
        <MarketplaceOrdersFeed />
      </section>
      <SupportChatbot />
    </>
  )
}
