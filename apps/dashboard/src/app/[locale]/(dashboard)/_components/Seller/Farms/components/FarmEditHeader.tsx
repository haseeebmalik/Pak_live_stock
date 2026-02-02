"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useTranslation } from "react-i18next"

type FarmEditHeaderProps = {
  onBack: () => void
  farmStatus: string
  getStatusColor: (status: string) => string
}

export function FarmEditHeader({
  onBack,
  farmStatus,
  getStatusColor,
}: FarmEditHeaderProps): JSX.Element {
  const { t } = useTranslation("editFarm")

  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
      <Button
        className="mt-4 h-12 w-full border-gray-300 px-8 text-base font-medium hover:border-gray-400 hover:bg-gray-50 sm:mt-0 sm:w-auto"
        type="button"
        variant="outline"
        onClick={onBack}
      >
        <ArrowLeft className="mr-2 size-4" />
        {t("header.back")}
      </Button>

      <div className="min-w-0 flex-1 text-center sm:text-left">
        <div className="flex items-center justify-center gap-3 sm:justify-start">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {t("header.title")}
          </h1>
          <Badge className={getStatusColor(farmStatus)}>{farmStatus}</Badge>
        </div>
        <p className="mt-4 text-lg text-gray-600">{t("header.subtitleAlt")}</p>
      </div>
    </div>
  )
}
