/* eslint-disable import/order */
import dynamic from "next/dynamic"
import type { Metadata } from "next"

import { BUYER_SERVICE_FEE, SELLER_SERVICE_FEE } from "@package/utils"

import { PricingPageClient } from "./PricingPageClient"

export const metadata: Metadata = {
  title: "Pricing | VitoFarms Poultry Platform",
  description: `Transparent pay-as-you-go pricing. Rs ${SELLER_SERVICE_FEE.toLocaleString()} per order for sellers, Rs ${BUYER_SERVICE_FEE.toLocaleString()} per order for buyers. No hidden charges, no subscriptions.`,
}

// Disable SSR for pricing content to avoid i18n hydration mismatches
const PricingPageNoSSR = dynamic(() => Promise.resolve(PricingPageClient), {
  ssr: false,
  loading: () => null,
})

export default function PricingPage({
  params,
}: {
  params: { locale: string }
}) {
  return <PricingPageNoSSR locale={params.locale} />
}
