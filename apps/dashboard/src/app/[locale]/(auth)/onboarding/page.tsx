/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
import { Container } from "@package/ui/container"
import { featureFlags } from "@package/utils"
import { notFound } from "next/navigation"

import type { Metadata } from "next"

import { PostSigninRedirect } from "@/components/PostSigninRedirect/PostSigninRedirect"
import { getValidLocale } from "@/lib/locale"

import { OnboardingProvider } from "./_components/OnboardingProvider/OnboardingProvider"

import authEn from "../../../../../public/locales/en/auth.json"
import authUr from "../../../../../public/locales/ur/auth.json"

const authByLocale = {
  en: authEn as {
    pages: { onboarding: { title: string; description: string } }
  },
  ur: authUr as {
    pages: { onboarding: { title: string; description: string } }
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
    authByLocale[validLocale]?.pages.onboarding ??
    authByLocale.en.pages.onboarding
  return { title, description }
}

export default function OnboardingPage() {
  if (!featureFlags.onboardingFlow) {
    return notFound()
  }

  return (
    <>
      <PostSigninRedirect />
      <Container className="flex w-full max-w-[650px] flex-col items-center justify-center overflow-x-hidden min-h-dynamic-screen">
        <OnboardingProvider />
      </Container>
    </>
  )
}
