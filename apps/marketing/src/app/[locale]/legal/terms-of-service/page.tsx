/* eslint-disable import/order*/
import dynamic from "next/dynamic"
import type { Metadata } from "next"

import { TermsOfServiceClient } from "./TermsOfServiceClient"

// Disable SSR for the Terms of Service content to avoid i18n hydration mismatches
const TermsOfServiceClientNoSSR = dynamic(
  () => Promise.resolve(TermsOfServiceClient),
  {
    ssr: false,
    loading: () => null,
  }
)

export const metadata: Metadata = {
  title: "Terms of Service | VitoFarms",
  description: "Terms of service for VitoFarms B2B marketplace platform",
}

export default function TermsOfServicePage({
  params,
}: {
  params: { locale: string }
}) {
  return <TermsOfServiceClientNoSSR locale={params.locale} />
}
