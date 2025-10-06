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
    <div className="container mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back to Orders
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Negotiate Order {orderId}</h1>
          <p className="text-muted-foreground">
            Manage your bid and respond to buyer counter-offers
          </p>
        </div>
      </div>

      {/* Seller Negotiation Panel */}
      <SellerNegotiationPanel />
    </div>
  )
}
