"use client"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import { SellerContractNegotiationPanel } from "@/app/[locale]/(dashboard)/_components/Seller/Contracts/components/SellerContractNegotiationPanel"

type NavBackButtonProps = {
  onBack: () => void
}

function NavBackButton({ onBack }: NavBackButtonProps) {
  return (
    <div className="relative mb-4 sm:mb-6">
      <Button
        className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
        variant="outline"
        onClick={onBack}
      >
        <ArrowLeft className="mr-2 size-4" />
        <span className="hidden sm:inline">Back to Contract</span>
        <span className="sm:hidden">Back</span>
      </Button>
    </div>
  )
}

function BackgroundPattern() {
  return (
    <div
      className="absolute inset-0 opacity-20"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      }}
    />
  )
}

type TitleSectionProps = {
  contractId: string
}

function TitleSection({ contractId }: TitleSectionProps) {
  return (
    <section className="relative space-y-3 sm:space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
            <svg
              className="size-5 text-white sm:size-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Negotiate
            </h1>
            <p className="text-lg font-medium text-blue-100 sm:text-xl">
              Contract {contractId}
            </p>
          </div>
        </div>
      </div>
      <p className="max-w-2xl text-base text-blue-100/90 sm:text-lg">
        Manage your bid and respond to buyer counter-offers for this contract
      </p>
    </section>
  )
}

export default function SellerContractNegotiatePage({
  params,
}: {
  params: { contractId: string }
}) {
  const router = useRouter()
  const { contractId } = params

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto space-y-8 p-4">
        {/* Enhanced Header Section (match buyer UI) */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
          <BackgroundPattern />
          <NavBackButton onBack={() => router.back()} />
          <TitleSection contractId={contractId} />
        </div>

        {/* Seller Contract Negotiation Panel */}
        <SellerContractNegotiationPanel contractId={contractId} />
      </div>
    </div>
  )
}
