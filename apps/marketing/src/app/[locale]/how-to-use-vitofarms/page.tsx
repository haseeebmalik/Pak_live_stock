/* eslint-disable import/order */
import dynamic from "next/dynamic"
import type { Metadata } from "next"

import { HowToUseVitofarmsPageClient } from "./_components/HowToUseVitofarmsPageClient"

export const metadata: Metadata = {
  title: "How to Use VitoFarms | Tutorial Videos | Poultry Platform",
  description:
    "Learn how to use VitoFarms platform. Watch tutorial videos for buyers, transporters, and farmers on how to confirm orders, buy from farms, manage farms, and sell flocks.",
}

// Disable SSR for the content to avoid i18n hydration mismatches
const HowToUseVitofarmsPageNoSSR = dynamic(
  () => Promise.resolve(HowToUseVitofarmsPageClient),
  {
    ssr: false,
    loading: () => null,
  }
)

export default function HowToUseVitofarmsPage({
  params,
}: {
  params: { locale: string }
}) {
  return <HowToUseVitofarmsPageNoSSR locale={params.locale} />
}
