/* eslint-disable import/order*/
import dynamic from "next/dynamic"
import type { Metadata } from "next"

import { PrivacyPolicyClient } from "./PrivacyPolicyClient"

// Disable SSR for the privacy policy content to avoid i18n hydration mismatches
const PrivacyPolicyClientNoSSR = dynamic(
  () => Promise.resolve(PrivacyPolicyClient),
  {
    ssr: false,
    loading: () => null,
  }
)

export const metadata: Metadata = {
  title: "Privacy Policy | VitoFarms",
  description: "Privacy policy for VitoFarms B2B Marketplace Platform",
}

export default function PrivacyPolicyPage({
  params,
}: {
  params: { locale: string }
}) {
  return <PrivacyPolicyClientNoSSR locale={params.locale} />
}
