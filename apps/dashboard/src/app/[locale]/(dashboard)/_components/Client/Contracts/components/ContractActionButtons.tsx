"use client"

import { Button } from "@package/ui/button"
import { Bell } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

type ContractActionButtonsProps = {
  contractId: string
  size?: "sm" | "default" | "lg"
  className?: string
  activeOffersCount?: number
}

export function ContractActionButtons({
  contractId,
  size = "sm",
  activeOffersCount = 0,
}: ContractActionButtonsProps) {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewOffers = () => {
    router.push(`/${locale}/client/contracts/${contractId}/negotiate`)
  }

  return (
    <div className="flex flex-wrap gap-2">
      {activeOffersCount > 0 && (
        <Button
          className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
          size={size}
          onClick={handleViewOffers}
        >
          <span className="relative mr-2 inline-flex">
            <Bell className="size-4" />
            <span className="absolute -right-2 -top-2 inline-flex items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
              {activeOffersCount}
            </span>
          </span>
          View all offers
        </Button>
      )}
    </div>
  )
}
