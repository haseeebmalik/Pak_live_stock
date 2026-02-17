/* eslint-disable react/jsx-sort-props, import/order */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { YouTubeEmbed } from "@/components/Video/YouTubeEmbed"

function SectionContainer({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={`rounded-2xl border bg-card p-6 shadow-sm sm:p-8 ${className ?? ""}`}
    >
      {children}
    </section>
  )
}

function Hero() {
  const { t } = useTranslation("how-to-use-vitofarms")

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 p-8 text-white shadow-2xl sm:p-10 lg:p-12">
      <div className="absolute inset-0 opacity-15">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)",
            backgroundSize: "18px 18px",
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col gap-6">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {t("hero.title")}
          </h1>
          <p className="max-w-xl text-sm text-orange-50 sm:text-base lg:text-lg">
            {t("hero.subtitle")}
          </p>
        </div>
      </div>
    </div>
  )
}

function BuyersAndTransportersSection() {
  const { t } = useTranslation("how-to-use-vitofarms")

  // Get video ID from translation or use placeholder
  const videoId = t("sections.buyersTransporters.videoId")

  return (
    <SectionContainer>
      <div className="mb-6 space-y-2">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("sections.buyersTransporters.title")}
        </h2>
        <p className="text-muted-foreground">
          {t("sections.buyersTransporters.description")}
        </p>
      </div>

      {videoId && videoId !== "sections.buyersTransporters.videoId" ? (
        <YouTubeEmbed
          videoId={videoId}
          title={t("sections.buyersTransporters.title")}
          className="mt-4"
        />
      ) : (
        <div className="mt-4 flex aspect-video items-center justify-center rounded-lg border bg-muted">
          <p className="text-muted-foreground">
            {t("sections.buyersTransporters.videoPlaceholder")}
          </p>
        </div>
      )}
    </SectionContainer>
  )
}

function FarmersSection() {
  const { t } = useTranslation("how-to-use-vitofarms")

  // Get video IDs from translations
  const videoIdPart1 = t("sections.farmers.part1.videoId")
  const videoIdPart2 = t("sections.farmers.part2.videoId")

  return (
    <SectionContainer>
      <div className="mb-6 space-y-2">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("sections.farmers.title")}
        </h2>
        <p className="text-muted-foreground">
          {t("sections.farmers.description")}
        </p>
      </div>

      <div className="space-y-8">
        {/* Part 1 */}
        <div className="space-y-3">
          <h3 className="text-xl font-semibold">
            {t("sections.farmers.part1.title")}
          </h3>
          {videoIdPart1 && videoIdPart1 !== "sections.farmers.part1.videoId" ? (
            <YouTubeEmbed
              videoId={videoIdPart1}
              title={t("sections.farmers.part1.title")}
            />
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-lg border bg-muted">
              <p className="text-muted-foreground">
                {t("sections.farmers.part1.videoPlaceholder")}
              </p>
            </div>
          )}
        </div>

        {/* Part 2 */}
        <div className="space-y-3">
          <h3 className="text-xl font-semibold">
            {t("sections.farmers.part2.title")}
          </h3>
          {videoIdPart2 && videoIdPart2 !== "sections.farmers.part2.videoId" ? (
            <YouTubeEmbed
              videoId={videoIdPart2}
              title={t("sections.farmers.part2.title")}
            />
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-lg border bg-muted">
              <p className="text-muted-foreground">
                {t("sections.farmers.part2.videoPlaceholder")}
              </p>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  )
}

export function HowToUseVitofarmsPageClient({ locale }: { locale: string }) {
  const { i18n } = useTranslation("how-to-use-vitofarms")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let isMounted = true

    const ensureLanguage = async () => {
      try {
        if (i18n.language !== locale) {
          await i18n.changeLanguage(locale)
        }
        if (isMounted) {
          setReady(true)
        }
      } catch {
        if (isMounted) {
          setReady(true)
        }
      }
    }

    void ensureLanguage()

    return () => {
      isMounted = false
    }
  }, [i18n, locale])

  if (!ready) {
    return null
  }

  return (
    <main className="container mx-auto space-y-8 p-4 py-10 sm:space-y-10 sm:p-6 lg:space-y-12">
      <Hero />
      <BuyersAndTransportersSection />
      <FarmersSection />
    </main>
  )
}
