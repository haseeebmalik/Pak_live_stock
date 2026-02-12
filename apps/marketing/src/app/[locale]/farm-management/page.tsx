import type { Metadata } from "next"

import { FarmManagementPageClient } from "./_components/FarmManagementPageClient"

export const metadata: Metadata = {
  title: "Farm Management | VitoFarms Poultry Platform",
  description:
    "Manage your poultry farms for free and sell your live stock directly to serious buyers through the VitoFarms marketplace.",
}

export default function FarmManagementPage({
  params,
}: {
  params: { locale: string }
}) {
  return <FarmManagementPageClient locale={params.locale} />
}
