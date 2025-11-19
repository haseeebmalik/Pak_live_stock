import {
  ArrowRight,
  DollarSign,
  Link2,
  Share2,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Partnership | Earn with vitofarms Poultry Marketplace",
  description:
    "Join our affiliate/partner program. Share your link and earn commission on every completed order.",
}

function HeroSection() {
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
          <span>Start Earning Today</span>
        </div>
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Become a Partner
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-white/90 sm:text-xl">
          Earn money by referring poultry farms or transporter to Vitofarms
          Poultry Marketplace. Share your unique link with them and get paid on
          every completed order.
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

function HowItWorks({ locale }: { locale: string }) {
  return (
    <section className="container mx-auto space-y-12 p-4 py-12 sm:p-6">
      <HeroSection />

      {/* Commission Structure */}
      <div>
        <div className="mb-8 text-center">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            How Much You Earn
          </h2>
          <p className="mx-auto max-w-2xl text-slate-600">
            You can earn a share from every completed order.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <CommissionCard
            amount="Rs 100"
            description="Earn Rs 100 for every completed order from sellers you refer."
            gradient="from-blue-500 to-blue-600"
            icon={Users}
            title="Refer a Seller"
          />
          <CommissionCard
            amount="Rs 200"
            description="Earn Rs 200 for every completed order from buyers you refer."
            gradient="from-green-500 to-green-600"
            icon={TrendingUp}
            title="Refer a Buyer"
          />
        </div>
      </div>

      {/* How It Works */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            How It Works
          </h2>
          <p className="mx-auto max-w-2xl text-slate-600">
            Get started in minutes and start earning passive income
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          <FeatureCard
            description="Register and receive your unique referral link with your personal refId"
            icon={Link2}
            title="Get Your Link"
          />
          <FeatureCard
            description="Share your link with farmers, traders, and poultry transporters in your network"
            icon={Share2}
            title="Share & Earn"
          />
          <FeatureCard
            description="Earn commission automatically on every completed order from your referrals"
            icon={DollarSign}
            title="Get Paid"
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
              Your Referral Link
            </h2>
            <p className="mb-4 text-sm text-slate-700 sm:text-base">
              Every user gets a unique{" "}
              <code className="rounded bg-orange-100 px-2 py-1 font-mono text-xs font-semibold text-slate-900 sm:text-sm">
                refId
              </code>{" "}
              and a shareable link:
            </p>
            <div className="rounded-lg border-2 border-orange-300 bg-white p-3 shadow-inner sm:p-4">
              <code className="block break-all font-mono text-xs text-slate-900 sm:text-base">
                https://vitofarms.com/en/ref/{"{refId}"}
              </code>
            </div>
            <p className="mt-4 text-sm text-slate-700 sm:text-base">
              Share this with anyone in the poultry business. When they sign up
              and complete orders, you earn commission on every order—it&apos;s
              that simple!
            </p>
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
              No Farm? Not a Buyer or Seller? You Can Still Earn!
            </h2>
            <p className="text-sm text-slate-700 sm:text-lg">
              Just register as a buyer to get your <b>refId</b> and link. Share
              it with farmers, traders, and poultry transporters. Earn on every
              completed order they make—simple and passive income!
            </p>
          </div>
        </div>
      </div>

      {/* Why Partner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Why Partner With Us?
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mb-3 text-3xl">📊</div>
            <h3 className="mb-2 font-semibold text-slate-900">
              Transparent Tracking
            </h3>
            <p className="text-sm text-slate-600">
              Commissions tracked per order with full transparency
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mb-3 text-3xl">🚀</div>
            <h3 className="mb-2 font-semibold text-slate-900">
              Fast-Growing Platform
            </h3>
            <p className="text-sm text-slate-600">
              Join a rapidly expanding B2B poultry marketplace
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="mb-3 text-3xl">💰</div>
            <h3 className="mb-2 font-semibold text-slate-900">
              Passive Income
            </h3>
            <p className="text-sm text-slate-600">
              Earn money by simply sharing your link—no active work needed
            </p>
          </div>
        </div>
      </div>

      <CallToAction signupUrl={getSignupUrl(locale)} />
    </section>
  )
}

function CallToAction({ signupUrl }: { signupUrl: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-orange-400 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 p-8 text-white shadow-2xl">
      <div className="absolute -right-12 -top-12 size-40 rounded-full bg-white/20 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 size-40 rounded-full bg-white/20 blur-3xl" />
      <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <div className="text-center sm:text-left">
          <h2 className="mb-2 text-2xl font-bold sm:text-3xl">
            Start Earning Today
          </h2>
          <p className="text-lg text-white/90">
            Get your referral link in minutes and start building passive income
          </p>
        </div>
        <a
          className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-bold text-slate-900 shadow-lg transition-all hover:scale-105 hover:bg-slate-50 hover:shadow-xl"
          href={signupUrl}
        >
          <span>Create Account</span>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </div>
  )
}

export default function PartnershipPage({
  params,
}: {
  params: { locale: string }
}) {
  return <HowItWorks locale={params.locale} />
}
