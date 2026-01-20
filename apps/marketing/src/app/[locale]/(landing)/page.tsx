/* eslint-disable import/order */
import type { Metadata } from "next"
import dynamic from "next/dynamic"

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

// MarketplaceHero uses client-side i18n language detection; disable SSR to avoid hydration text mismatches.
const MarketplaceHero = dynamic(
  () =>
    import("./_components/MarketplaceHero/MarketplaceHero").then((mod) => ({
      default: mod.MarketplaceHero,
    })),
  { ssr: false, loading: () => null }
)

// MarketplaceOrdersFeed uses client-side i18n; disable SSR to avoid hydration text mismatches once strings are localized.
const MarketplaceOrdersFeedNoSSR = dynamic(
  () =>
    import("./_components/MarketplaceOrdersFeed/MarketplaceOrdersFeed").then(
      (mod) => ({
        default: mod.MarketplaceOrdersFeed,
      })
    ),
  { ssr: false, loading: () => null }
)

// SupportChatbot uses client-side i18n; disable SSR to avoid hydration mismatches.
const SupportChatbotNoSSR = dynamic(
  () =>
    import("@/components/SupportChatbot").then((mod) => ({
      default: mod.SupportChatbot,
    })),
  { ssr: false, loading: () => null }
)

export const metadata: Metadata = {
  title: "VitoFarms | Poultry Marketplace ",
  description:
    "Pakistan’s No.1 B2B Poultry marketplace to place bulk orders for live chicken and receive competitive offers from verified Frams.",
}

export default function LandingPage() {
  return (
    <>
      <section className="container mx-auto space-y-8 p-4">
        <MarketplaceHero />
        <MarketplaceOrdersFeedNoSSR />
      </section>
      <SupportChatbotNoSSR />
    </>
  )
}
