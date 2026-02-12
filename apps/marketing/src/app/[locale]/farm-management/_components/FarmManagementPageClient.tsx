/* eslint-disable react/jsx-sort-props, import/order */
"use client"

import {
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LineChart,
  Users,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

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
  const { t } = useTranslation("farm-management")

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

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-orange-100 ring-1 ring-white/30">
            <CheckCircle2 className="size-4" />
            {t("hero.badge")}
          </span>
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

function Benefits() {
  const { t } = useTranslation("farm-management")

  const items = [
    {
      icon: ClipboardList,
      title: t("benefits.items.records.title"),
      body: t("benefits.items.records.body"),
    },
    {
      icon: LineChart,
      title: t("benefits.items.performance.title"),
      body: t("benefits.items.performance.body"),
    },
    {
      icon: CheckCircle2,
      title: t("benefits.items.readiness.title"),
      body: t("benefits.items.readiness.body"),
    },
    {
      icon: Users,
      title: t("benefits.items.marketAccess.title"),
      body: t("benefits.items.marketAccess.body"),
    },
    {
      icon: LayoutDashboard,
      title: t("benefits.items.freeTools.title"),
      body: t("benefits.items.freeTools.body"),
    },
  ]

  return (
    <SectionContainer>
      <div className="mb-6 space-y-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("benefits.title")}
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.title}
            className="group relative flex h-full flex-col gap-2 rounded-xl border bg-background p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
          >
            <div className="inline-flex size-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600 ring-1 ring-orange-100">
              <item.icon className="size-4" />
            </div>
            <h3 className="text-base font-semibold leading-snug">
              {item.title}
            </h3>
            <p className="text-sm text-muted-foreground">{item.body}</p>
          </div>
        ))}
      </div>
    </SectionContainer>
  )
}

function HowItWorks() {
  const { t } = useTranslation("farm-management")

  const steps = [
    {
      id: "1",
      title: t("howItWorks.steps.1.title"),
      body: t("howItWorks.steps.1.body"),
    },
    {
      id: "2",
      title: t("howItWorks.steps.2.title"),
      body: t("howItWorks.steps.2.body"),
    },
    {
      id: "3",
      title: t("howItWorks.steps.3.title"),
      body: t("howItWorks.steps.3.body"),
    },
    {
      id: "4",
      title: t("howItWorks.steps.4.title"),
      body: t("howItWorks.steps.4.body"),
    },
  ]

  return (
    <SectionContainer className="bg-gradient-to-br from-orange-50/70 via-background to-background">
      <div className="mb-6 space-y-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("howItWorks.title")}
        </h2>
      </div>
      <ol className="grid gap-4 sm:grid-cols-2">
        {steps.map((step) => (
          <li
            key={step.id}
            className="relative flex h-full flex-col gap-2 rounded-xl border bg-white/80 p-5 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
          >
            <div className="mb-1 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-orange-600">
              <span className="flex size-6 items-center justify-center rounded-full bg-orange-50 text-xs font-bold ring-1 ring-orange-100">
                {step.id}
              </span>
              <span>{t("howItWorks.stepLabel", { step: step.id })}</span>
            </div>
            <h3 className="text-base font-semibold leading-snug">
              {step.title}
            </h3>
            <p className="text-sm text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </SectionContainer>
  )
}

function getAppSignupUrl(locale: string): string {
  const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    url.hostname = `app.${url.hostname}`
  }
  return `${url.toString()}${locale}/signup`
}

function CTA({ locale }: { locale: string }) {
  const { t } = useTranslation("farm-management")
  const signupUrl = getAppSignupUrl(locale)

  return (
    <SectionContainer className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white">
      <div className="flex flex-col items-center gap-4 text-center sm:gap-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("cta.title")}
        </h2>
        <p className="max-w-2xl text-sm text-orange-50/90 sm:text-base">
          {t("cta.subtitle")}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
          <a
            href={signupUrl}
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-orange-700 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:px-7 sm:text-base"
          >
            {t("cta.buttons.manageFarm")}
          </a>
        </div>
      </div>
    </SectionContainer>
  )
}

export function FarmManagementPageClient({ locale }: { locale: string }) {
  const { i18n } = useTranslation("farm-management")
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
      <Benefits />
      <HowItWorks />

      <CTA locale={locale} />
    </main>
  )
}
