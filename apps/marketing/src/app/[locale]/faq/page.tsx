import dynamic from "next/dynamic"

import type { Metadata } from "next"

import { FAQPageClient } from "./FAQPageClient"

// Keep metadata here so layout can stay simple
export const metadata: Metadata = {
  title: "VitoFarms | FAQ  | Poultry Marketplace",
  description:
    "Answers to common questions about buying and selling bulk live chicken on VitoFarms, including orders, offers, delivery, and payments.",
}

// Disable SSR for the FAQ content to avoid i18n hydration mismatches
const FAQPageNoSSR = dynamic(() => Promise.resolve(FAQPageClient), {
  ssr: false,
  loading: () => null,
})

export default function FAQPage() {
  return <FAQPageNoSSR />
}
