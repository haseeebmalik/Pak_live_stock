import type { Metadata } from "next"

import { PartnershipPageClient } from "./_components/PartnershipPageClient"

export const metadata: Metadata = {
  title: "Partnership | Earn with vitofarms Poultry Marketplace",
  description:
    "Join our affiliate/partner program. Share your link and earn money on every completed order.",
}

export default function PartnershipPage({
  params,
}: {
  params: { locale: string }
}) {
  return <PartnershipPageClient locale={params.locale} />
}
