"use client"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import { SellerNegotiationPanel } from "@/app/[locale]/(dashboard)/_components/Seller/Orders/components/SellerNegotiationPanel"

export default function SellerNegotiatePage({
  params,
}: {
  params: { orderId: string }
}) {
  const router = useRouter()
  const { orderId } = params

  return (
    <div className="container mx-auto max-w-full space-y-6 overflow-x-hidden p-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back to Order
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold sm:text-2xl">
            Negotiate Order {orderId}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Manage your bid and respond to buyer counter-offers
          </p>
        </div>
      </div>

      {/* Seller Negotiation Panel */}
      <SellerNegotiationPanel />
    </div>
  )
}
