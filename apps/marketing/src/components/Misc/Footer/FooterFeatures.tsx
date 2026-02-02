"use client"

import { Typography } from "@package/ui/typography"
import { CreditCard, Eye, Package, Settings, Shield } from "lucide-react"
import { useTranslation } from "react-i18next"

type Feature = {
  icon: React.ComponentType<{ className?: string }>
  titleKey: string
}

export function FooterFeatures() {
  const { t } = useTranslation("common")

  const features: Feature[] = [
    {
      icon: Package,
      titleKey: "footer.features.trackOrder",
    },
    {
      icon: Shield,
      titleKey: "footer.features.secure",
    },
    {
      icon: Settings,
      titleKey: "footer.features.farmManagement",
    },
    {
      icon: Eye,
      titleKey: "footer.features.transparency",
    },
    {
      icon: CreditCard,
      titleKey: "footer.features.onTimePayments",
    },
  ]

  return (
    <div className="space-y-4">
      <Typography
        className="text-base font-semibold text-white md:text-lg"
        variant="h3"
      >
        {t("footer.features.title")}
      </Typography>
      <div className="space-y-2 md:space-y-3">
        {features.map((feature, index) => (
          <div
            key={index}
            className="flex items-center space-x-3 text-xs leading-relaxed text-slate-300 md:text-sm"
          >
            <feature.icon className="size-4 shrink-0 text-orange-500" />
            <span>{t(feature.titleKey)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
