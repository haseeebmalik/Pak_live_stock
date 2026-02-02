/* eslint-disable import/order*/
import dynamic from "next/dynamic"
import type { Metadata } from "next"

import { ShippingServicePolicyClient } from "./ShippingServicePolicyClient"

// Disable SSR for the shipping-service-policy content to avoid i18n hydration mismatches
const ShippingServicePolicyClientNoSSR = dynamic(
  () => Promise.resolve(ShippingServicePolicyClient),
  {
    ssr: false,
    loading: () => null,
  }
)

export const metadata: Metadata = {
  title: "Shipping/Service Policy | VitoFarms",
  description:
    "Shipping and service policy for VitoFarms B2B Marketplace Platform",
}

export default function ShippingServicePolicyPage({
  params,
}: {
  params: { locale: string }
}) {
  return <ShippingServicePolicyClientNoSSR locale={params.locale} />
}
