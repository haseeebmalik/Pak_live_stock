import { Typography } from "@package/ui/typography"
import { CreditCard, Eye, Package, Settings, Shield, Truck } from "lucide-react"

type Feature = {
  icon: React.ComponentType<{ className?: string }>
  title: string
}

const features: Feature[] = [
  {
    icon: Package,
    title: "Track order any time",
  },
  {
    icon: Shield,
    title: "Fast and more secure",
  },
  {
    icon: Truck,
    title: "On-time delivery",
  },
  {
    icon: Settings,
    title: "Easy farm management",
  },
  {
    icon: Eye,
    title: "Transparency",
  },
  {
    icon: CreditCard,
    title: "On Time payments",
  },
]

export function FooterFeatures() {
  return (
    <div className="space-y-4">
      <Typography
        className="text-base font-semibold text-white md:text-lg"
        variant="h3"
      >
        Features
      </Typography>
      <div className="space-y-2 md:space-y-3">
        {features.map((feature, index) => (
          <div
            key={index}
            className="flex items-center space-x-3 text-xs leading-relaxed text-slate-300 md:text-sm"
          >
            <feature.icon className="size-4 shrink-0 text-orange-500" />
            <span>{feature.title}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
