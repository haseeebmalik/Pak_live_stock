/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
import type { Metadata } from "next"
import dynamic from "next/dynamic"

import { getValidLocale } from "@/lib/locale"

import { PaymentSuccessDialog } from "@/app/[locale]/(dashboard)/_components/PaymentSuccessDialog/PaymentSuccessDialog"

import { PendingActionRedirect } from "./_components/PendingActionRedirect"

import dashboardEn from "../../../../public/locales/en/dashboard.json"
import dashboardUr from "../../../../public/locales/ur/dashboard.json"

// RoleBasedRedirect (and BuyerDashboard/SellerDashboard) use client-side i18n; disable SSR to avoid hydration text mismatches (same approach as marketing site).
const RoleBasedRedirect = dynamic(
  () =>
    import("./_components/RoleBasedRedirect").then((mod) => ({
      default: mod.RoleBasedRedirect,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-b-2 border-gray-900" />
      </div>
    ),
  }
)

const dashboardByLocale = {
  en: dashboardEn as { title: string; description: string },
  ur: dashboardUr as { title: string; description: string },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale?: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const validLocale = getValidLocale(locale ?? "en")
  const { title, description } =
    dashboardByLocale[validLocale] ?? dashboardByLocale.en
  return {
    title,
    description,
  }
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams?: { billing?: string }
}) {
  return (
    <>
      <div className="container mx-auto space-y-6 px-4 pb-4">
        <PendingActionRedirect />
        <RoleBasedRedirect />
        <section>
          <PaymentSuccessDialog billing={searchParams?.billing} />
        </section>
      </div>
    </>
  )
}
