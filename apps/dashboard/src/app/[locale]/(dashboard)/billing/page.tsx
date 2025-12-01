import type { Metadata } from "next"

// import { OnboardingContextProvider } from "@/app/[locale]/(auth)/onboarding/_contexts/onboardingContext"

// import { Header } from "./_components/Header/Header"
// import { PlanSection } from "./_components/PlanSection/PlanSection"

export const metadata: Metadata = {
  title: "Billing",
  description: "Billing page is not available",
  robots: {
    index: false,
    follow: false,
  },
}

export default function BillingPage() {
  // This page is currently disabled and will redirect via middleware
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Page Not Available</h1>
      </div>
    </div>
  )
}

// Original content commented out:
/*
export default function BillingPage() {
  return (
    <OnboardingContextProvider>
      <section className="flex flex-col items-start gap-6">
        <Header />
        <PlanSection />
      </section>
    </OnboardingContextProvider>
  )
}
*/
