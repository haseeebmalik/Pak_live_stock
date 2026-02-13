/*eslint-disable import/order, sort-imports, react/jsx-sort-props, @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useRouter } from "next/navigation"

import { Button } from "@package/ui/button"

import { ArrowLeft } from "lucide-react"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

import { FarmManagementDashboard } from "../../../../_components/Seller/Farms/components/FarmManagement/FarmManagementDashboard"

interface FarmManagementPageProps {
  params: {
    farmId: string
  }
}

export default function FarmManagementPage({
  params,
}: FarmManagementPageProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("farmManagement")
  const { farmId } = params

  const { data: farm } = api.farm.getById.useQuery(
    { farmId },
    { enabled: !!farmId }
  )

  const handleBack = () => {
    router.push(`/${locale}/seller/farms/${farmId}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto space-y-6 p-4 md:p-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="px-3 py-2 text-sm text-slate-700 hover:text-slate-900 hover:bg-white/60 rounded-xl transition-all duration-200"
            onClick={handleBack}
          >
            <ArrowLeft className="mr-2 size-4" />
            <span>{t("header.backToFarm", "Back to farm")}</span>
          </Button>
        </div>

        <FarmManagementDashboard farmId={farmId} farmName={farm?.name} />
      </div>
    </div>
  )
}
