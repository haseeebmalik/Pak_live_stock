/* eslint-disable import/order*/
"use client"

import {
  ArrowRight,
  DollarSign,
  Link2,
  Share2,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { CallToAction } from "./CallToAction"

function HeroSection() {
  const { t } = useTranslation("partnership")

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 p-8 text-white shadow-2xl sm:p-12">
      {/* Decorative background pattern */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        }}
      />
      {/* Floating decorative circles */}
      <div className="absolute -right-12 -top-12 size-40 rounded-full bg-white/20 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 size-48 rounded-full bg-white/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-bold text-orange-700 shadow-[0_4px_20px_rgba(255,255,255,0.5)] ring-2 ring-white transition-all hover:scale-110 hover:shadow-[0_6px_30px_rgba(255,255,255,0.7)] sm:text-lg">
          <Zap className="size-5 animate-pulse text-orange-600" />
          <span>{t("badge")}</span>
        </div>
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          {t("heroTitle")}
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-white/90 sm:text-xl">
          {t("heroSubtitle")}
        </p>
      </div>
    </div>
  )
}

function CommissionCard({
  icon: Icon,
  title,
  amount,
  description,
  gradient,
}: {
  icon: React.ElementType
  title: string
  amount: string
  description: string
  gradient: string
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl border-2 border-white bg-gradient-to-br ${gradient} p-6 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl`}
    >
      <div className="absolute -right-8 -top-8 size-32 rounded-full bg-white/20 blur-2xl" />
      <div className="relative z-10">
        <div className="mb-4 inline-flex rounded-lg bg-white/30 p-3 backdrop-blur-sm">
          <Icon className="size-6 text-white" strokeWidth={2.5} />
        </div>
        <h3 className="mb-2 text-xl font-bold text-white">{title}</h3>
        <div className="mb-3 text-3xl font-extrabold text-white">{amount}</div>
        <p className="text-sm text-white/90">{description}</p>
      </div>
    </div>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-6 shadow-md transition-all duration-300 hover:border-orange-300 hover:shadow-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative z-10">
        <div
          className={`mb-4 inline-flex rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 p-3 text-white shadow-md`}
        >
          <Icon className="size-6" strokeWidth={2.5} />
        </div>
        <h3 className="mb-2 text-lg font-bold text-slate-900">{title}</h3>
        <p className="text-slate-600">{description}</p>
      </div>
    </div>
  )
}

function getSignupUrl(locale: string): string {
  const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    url.hostname = `app.${url.hostname}`
  }
  return `${url.toString()}${locale}/signup`
}

export function PartnershipPageClient({ locale }: { locale: string }) {
  const { t, i18n } = useTranslation("partnership")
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
    // Avoid hydration mismatches by not rendering translated text
    // until i18next is synced with the current route locale.
    return null
  }

  return (
    <section className="container mx-auto space-y-12 p-4 py-12 sm:p-6">
      <HeroSection />

      {/* Commission Structure */}
      <div>
        <div className="mb-8 text-center">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            {t("earnSectionTitle")}
          </h2>
          <p className="mx-auto max-w-2xl text-slate-600">
            {t("earnSectionSubtitle")}
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <CommissionCard
            amount={t("commission.seller.amount")}
            description={t("commission.seller.description")}
            gradient="from-blue-500 to-blue-600"
            icon={Users}
            title={t("commission.seller.title")}
          />
          <CommissionCard
            amount={t("commission.buyer.amount")}
            description={t("commission.buyer.description")}
            gradient="from-green-500 to-green-600"
            icon={TrendingUp}
            title={t("commission.buyer.title")}
          />
        </div>
      </div>

      {/* How It Works */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            {t("howItWorks.title")}
          </h2>
          <p className="mx-auto max-w-2xl text-slate-600">
            {t("howItWorks.subtitle")}
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          <FeatureCard
            description={t("howItWorks.steps.getLink.description")}
            icon={Link2}
            title={t("howItWorks.steps.getLink.title")}
          />
          <FeatureCard
            description={t("howItWorks.steps.share.description")}
            icon={Share2}
            title={t("howItWorks.steps.share.title")}
          />
          <FeatureCard
            description={t("howItWorks.steps.earn.description")}
            icon={DollarSign}
            title={t("howItWorks.steps.earn.title")}
          />
        </div>
      </div>

      {/* Referral Link Info */}
      <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 p-4 shadow-lg sm:p-8">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="shrink-0 rounded-lg bg-orange-500 p-2 sm:p-3">
            <Link2 className="size-4 text-white sm:size-6" strokeWidth={2.5} />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="mb-2 text-xl font-bold text-slate-900 sm:text-2xl">
              {t("referral.title")}
            </h2>
            <p className="mb-4 text-sm text-slate-700 sm:text-base">
              {t("referral.description.prefix")}
              <code className="rounded bg-orange-100 px-2 py-1 font-mono text-xs font-semibold text-slate-900 sm:text-sm">
                refId
              </code>{" "}
              {t("referral.description.suffix")}
            </p>
            <div className="rounded-lg border-2 border-orange-300 bg-white p-3 shadow-inner sm:p-4">
              <code className="block break-all font-mono text-xs text-slate-900 sm:text-base">
                https://app.vitofarms.com/en/ref/{"{refId}"}
              </code>
            </div>
            <p className="mt-4 text-sm text-slate-700 sm:text-base">
              {t("referral.note")}
            </p>
            <div className="mt-6 text-center sm:text-left">
              <a
                className="group inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-bold text-white shadow-lg transition-all hover:scale-105 hover:bg-orange-600 hover:shadow-xl"
                href={getSignupUrl(locale)}
              >
                <span>{t("buttons.signUpNow")}</span>
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Special Note */}
      <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 p-4 shadow-lg sm:p-8">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="shrink-0 rounded-full bg-amber-400 p-2 text-xl sm:p-3 sm:text-2xl">
            💡
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">
              {t("specialNote.title")}
            </h2>
            <p className="text-sm text-slate-700 sm:text-lg">
              {t("specialNote.body")}
            </p>
          </div>
        </div>
      </div>

      {/* Why Partner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            {t("whyPartner.title")}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mb-3 text-3xl">📊</div>
            <h3 className="mb-2 font-semibold text-slate-900">
              {t("whyPartner.cards.tracking.title")}
            </h3>
            <p className="text-sm text-slate-600">
              {t("whyPartner.cards.tracking.body")}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mb-3 text-3xl">🚀</div>
            <h3 className="mb-2 font-semibold text-slate-900">
              {t("whyPartner.cards.platform.title")}
            </h3>
            <p className="text-sm text-slate-600">
              {t("whyPartner.cards.platform.body")}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mb-3 text-3xl">💰</div>
            <h3 className="mb-2 font-semibold text-slate-900">
              {t("whyPartner.cards.income.title")}
            </h3>
            <p className="text-sm text-slate-600">
              {t("whyPartner.cards.income.body")}
            </p>
          </div>
        </div>
      </div>

      <CallToAction signupUrl={getSignupUrl(locale)} />
    </section>
  )
}
