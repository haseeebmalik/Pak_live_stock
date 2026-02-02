/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
import { Container } from "@package/ui/container"
import type { Metadata } from "next"
import dynamic from "next/dynamic"

import { getValidLocale } from "@/lib/locale"

import { AuthPageSkeleton } from "../_components/AuthPageSkeleton"

import authEn from "../../../../../public/locales/en/auth.json"
import authUr from "../../../../../public/locales/ur/auth.json"

// Auth uses client-side i18n; disable SSR to avoid hydration text mismatches (same approach as dashboard, profile).
const Auth = dynamic(
  () =>
    import("../_components/Auth/Auth").then((mod) => ({ default: mod.Auth })),
  {
    ssr: false,
    loading: () => <AuthPageSkeleton />,
  }
)

const authByLocale = {
  en: authEn as { pages: { signUp: { title: string; description: string } } },
  ur: authUr as { pages: { signUp: { title: string; description: string } } },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale?: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const validLocale = getValidLocale(locale ?? "en")
  const { title, description } =
    authByLocale[validLocale]?.pages.signUp ?? authByLocale.en.pages.signUp
  return { title, description }
}

export default function SignUpPage() {
  return (
    <Container className="flex flex-col items-center justify-center px-6 min-h-dynamic-screen sm:px-4">
      <div className="w-full max-w-sm">
        <Auth isSignUp />
      </div>
    </Container>
  )
}
