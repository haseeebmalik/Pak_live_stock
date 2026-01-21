/* eslint-disable import/order*/
import dynamic from "next/dynamic"
import type { Metadata } from "next"

import { ReturnRefundPolicyClient } from "./ReturnRefundPolicyClient"

// Disable SSR for the return-refund-policy content to avoid i18n hydration mismatches
const ReturnRefundPolicyClientNoSSR = dynamic(
  () => Promise.resolve(ReturnRefundPolicyClient),
  {
    ssr: false,
    loading: () => null,
  }
)

export const metadata: Metadata = {
  title: "Return/Refund Policy | VitoFarms",
  description:
    "Return and refund policy for VitoFarms B2B Marketplace Platform",
}

export default function ReturnRefundPolicyPage({
  params,
}: {
  params: { locale: string }
}) {
  return <ReturnRefundPolicyClientNoSSR locale={params.locale} />
}
