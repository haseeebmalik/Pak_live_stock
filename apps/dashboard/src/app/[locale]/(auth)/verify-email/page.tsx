/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
import { Container } from "@package/ui/container"
import type { Metadata } from "next"
import dynamic from "next/dynamic"

import { getValidLocale } from "@/lib/locale"

import { AuthPageSkeleton } from "../_components/AuthPageSkeleton"

import authEn from "../../../../../public/locales/en/auth.json"
import authUr from "../../../../../public/locales/ur/auth.json"

// ClientWrapper (EmailVerificationForm) uses client-side i18n; disable SSR to avoid hydration text mismatches.
const ClientWrapper = dynamic(
  () =>
    import("./ClientWrapper").then((mod) => ({ default: mod.ClientWrapper })),
  {
    ssr: false,
    loading: () => <AuthPageSkeleton />,
  }
)

const authByLocale = {
  en: authEn as {
    pages: { verifyEmail: { title: string; description: string } }
  },
  ur: authUr as {
    pages: { verifyEmail: { title: string; description: string } }
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale?: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const validLocale = getValidLocale(locale ?? "en")
  const { title, description } =
    authByLocale[validLocale]?.pages.verifyEmail ??
    authByLocale.en.pages.verifyEmail
  return { title, description }
}

interface VerifyEmailPageProps {
  searchParams: Promise<{ token?: string }>
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const { token } = await searchParams
  return (
    <Container className="flex flex-col items-center justify-center min-h-dynamic-screen">
      <ClientWrapper token={token} />
    </Container>
  )
}
