"use client"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import { NegotiationPanel } from "@/app/[locale]/(dashboard)/_components/Client/Orders/components/NegotiationPanel"

export default function NegotiatePage({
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
          Back to Order
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Negotiate Order {orderId}</h1>
          <p className="text-muted-foreground">
            Review offers and negotiate terms with sellers
          </p>
        </div>
      </div>

      {/* Negotiation Panel */}
      <NegotiationPanel />
    </div>
  )
}
