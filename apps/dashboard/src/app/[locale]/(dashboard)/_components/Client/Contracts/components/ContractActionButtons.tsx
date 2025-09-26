"use client"

import { Button } from "@package/ui/button"
import { Eye } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

type ContractActionButtonsProps = {
  contractId: string
  size?: "sm" | "default" | "lg"
  className?: string
}

export function ContractActionButtons({
  contractId,
  size = "sm",
  className = "",
}: ContractActionButtonsProps): JSX.Element {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewDetails = (): void => {
    router.push(`/${locale}/client/contracts/${contractId}`)
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        className={className}
        size={size}
        variant="outline"
        onClick={handleViewDetails}
      >
        <Eye className="mr-2 size-4" />
        View Details
      </Button>
    </div>
  )
}
