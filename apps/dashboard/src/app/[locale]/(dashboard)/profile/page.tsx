/*eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition*/
import type { Metadata } from "next"
import dynamic from "next/dynamic"

import { getValidLocale } from "@/lib/locale"

import profileEn from "../../../../../public/locales/en/profile.json"
import profileUr from "../../../../../public/locales/ur/profile.json"

// ProfilePageContent uses client-side i18n; disable SSR to avoid hydration text mismatches (same approach as dashboard, OrderPlacement, etc.).
const ProfilePageContent = dynamic(
  () =>
    import("./_components/ProfilePageContent").then((mod) => ({
      default: mod.ProfilePageContent,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="container mx-auto max-w-4xl px-4 py-6">
        <div className="mb-8 border-b pb-4">
          <div className="size-8 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-5 w-64 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-64 animate-pulse rounded-lg bg-muted" />
      </div>
    ),
  }
)

const profileByLocale = {
  en: profileEn as { title: string; description: string },
  ur: profileUr as { title: string; description: string },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale?: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const validLocale = getValidLocale(locale ?? "en")
  const { title, description } =
    profileByLocale[validLocale] ?? profileByLocale.en
  return {
    title,
    description,
  }
}

export default function ProfilePage() {
  return <ProfilePageContent />
}
