"use client"

import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

import { FarmDetailView } from "../../../_components/Seller/Farms/components/FarmDetailView"

interface FarmDetailPageProps {
  params: {
    farmId: string
  }
}

export default function FarmDetailPage({ params }: FarmDetailPageProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { farmId } = params

  const handleBack = () => {
    router.push(`/${locale}?tab=farms`)
  }

  const handleEdit = (farmId: string) => {
    router.push(`/${locale}/seller/farms/${farmId}/edit`)
  }

  return (
    <FarmDetailView farmId={farmId} onBack={handleBack} onEdit={handleEdit} />
  )
}
