"use client"

import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

import { EditFarmForm } from "../../../../_components/Seller/Farms/components/EditFarmForm"

interface EditFarmPageProps {
  params: {
    farmId: string
  }
}

export default function EditFarmPage({ params }: EditFarmPageProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { farmId } = params

  const handleBack = () => {
    router.push(`/${locale}/seller/farms/${farmId}`)
  }

  return <EditFarmForm farmId={farmId} onBack={handleBack} />
}
