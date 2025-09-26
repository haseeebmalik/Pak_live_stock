"use client"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import { ContractNegotiationPanel } from "@/app/[locale]/(dashboard)/_components/Client/Contracts"

type PageProps = {
  params: { locale: string; contractId: string }
}

export default function Page({ params }: PageProps) {
  const router = useRouter()
  const { contractId } = params

  return (
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back to Contract
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            Negotiate Contract {contractId}
          </h1>
          <p className="text-muted-foreground">
            Review offers and negotiate terms with sellers
          </p>
        </div>
      </div>

      <ContractNegotiationPanel contractId={contractId} />
    </div>
  )
}
