"use client"

import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

import { CreateFarmForm } from "../../../_components/Seller/Farms/components/CreateFarmForm"

export default function NewFarmPage() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleBack = () => {
    router.back()
  }

  const handleSuccess = (farmId: string) => {
    router.push(`/${locale}/seller/farms/${farmId}`)
  }

  return <CreateFarmForm onBack={handleBack} onSuccess={handleSuccess} />
}
