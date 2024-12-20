import type { Metadata } from "next"

import { CarouselAutoScroll } from "./_components/CarouselAutoScroll/CarouselAutoScroll"
import { CTASection } from "./_components/CTASection/CTASection"
import { DemoSection } from "./_components/DemoSection/DemoSection"
import { FAQSection } from "./_components/FAQSection/FAQSection"
import { FeatureSectionGrid } from "./_components/FeatureSectionGrid/FeatureSectionGrid"
import { FeaturesSection } from "./_components/FeaturesSection/FeaturesSection"
import { FeaturesSectionSmall } from "./_components/FeaturesSectionSmall/FeaturesSectionSmall"
import { HeroSection } from "./_components/HeroSection/HeroSection"
import { PainSection } from "./_components/PainSection/PainSection"
import { PricingSection } from "./_components/PricingSection/PricingSection"
import { SocialProofSection } from "./_components/SocialProofSection/SocialProofSection"

export const metadata: Metadata = {
  title: "Landing",
  description: "Landing",
}

export default function LandingPage() {
  return (
    <section>
      <HeroSection />
      <CarouselAutoScroll className="my-24" />
      <DemoSection />
      <PainSection />
      <SocialProofSection />
      <CTASection
        buttonLabel="CTA button text"
        text="Subtitle to describe the solution to the users pain points again."
        title="Title to describe the benefit with your product again"
      />
      <FeaturesSection />
      <FeatureSectionGrid />
      <FeaturesSectionSmall />
      <PricingSection />
      <FAQSection />
      <CTASection
        buttonLabel="CTA button text"
        text="Subtitle to describe the solution to the users pain points again."
        title="Title to describe the benefit with your product again"
      />
    </section>
  )
}
