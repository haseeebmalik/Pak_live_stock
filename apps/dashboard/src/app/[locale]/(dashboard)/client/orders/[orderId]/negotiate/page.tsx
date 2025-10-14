"use client"

import { NegotiateHeader } from "@/app/[locale]/(dashboard)/_components/Client/Orders/components/NegotiateHeader"
import { NegotiationPanel } from "@/app/[locale]/(dashboard)/_components/Client/Orders/components/NegotiationPanel"

export default function NegotiatePage({
  params,
}: {
  params: { orderId: string }
}) {
  const { orderId } = params

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto space-y-8 p-4">
        <NegotiateHeader orderId={orderId} />
        <NegotiationPanel />
      </div>
    </div>
  )
}
