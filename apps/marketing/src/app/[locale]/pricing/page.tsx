/* eslint-disable  import/order, react/jsx-sort-props  */
import {
  ArrowRight,
  Check,
  CheckCircle2,
  DollarSign,
  ShoppingCart,
  Store,
  Users,
  Zap,
} from "lucide-react"

import type { Metadata } from "next"

import { Typography } from "@package/ui/typography"
import { BUYER_SERVICE_FEE, SELLER_SERVICE_FEE } from "@package/utils"

export function generateMetadata(): Metadata {
  return {
    title: "Pricing | VitoFarms Poultry Platform",
    description: `Transparent pay-as-you-go pricing. Rs ${SELLER_SERVICE_FEE.toLocaleString()} per order for sellers, Rs ${BUYER_SERVICE_FEE.toLocaleString()} per order for buyers. No hidden charges, no subscriptions.`,
  }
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
          <span>Pay As You Go</span>
        </div>
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Simple, Transparent Pricing
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-white/90 sm:text-xl">
          No subscriptions, no hidden fees. Pay only when you complete an order.
          Start selling or buying poultry with complete transparency.
        </p>
      </div>
    </div>
  )
}

function PricingCard({
  icon: Icon,
  title,
  price,
  description,
  features,
  gradient,
  highlight = false,
}: {
  icon: React.ElementType
  title: string
  price: number
  description: string
  features: string[]
  gradient: string
  highlight?: boolean
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl border-2 ${
        highlight
          ? "border-orange-500 bg-white shadow-2xl"
          : "border-slate-200 bg-white shadow-lg"
      } p-8 transition-all duration-300 hover:scale-105 hover:shadow-xl`}
    >
      {highlight && (
        <div className="absolute -right-8 -top-8 size-32 rounded-full bg-orange-500/20 blur-2xl" />
      )}
      <div className="relative z-10">
        <div
          className={`mb-6 inline-flex rounded-lg bg-gradient-to-br ${
            highlight ? "from-orange-500 to-orange-600" : gradient
          } p-4 shadow-md`}
        >
          <Icon className="size-8 text-white" strokeWidth={2.5} />
        </div>
        <h3 className="mb-2 text-2xl font-bold text-slate-900">{title}</h3>
        <div className="mb-4 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-slate-900">
            Rs {price.toLocaleString()}
          </span>
          <span className="text-lg text-slate-600">per order</span>
        </div>
        <p className="mb-6 text-slate-600">{description}</p>
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="mt-1 shrink-0 rounded-full bg-green-100 p-1">
                <Check className="size-4 text-green-600" strokeWidth={3} />
              </div>
              <span className="text-slate-700">{feature}</span>
            </li>
          ))}
        </ul>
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
        <div className="mb-4 inline-flex rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 p-3 text-white shadow-md">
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

function PricingContent({ locale }: { locale: string }) {
  return (
    <section className="container mx-auto space-y-12 p-4 py-12 sm:p-6">
      <HeroSection />

      {/* Pricing Cards */}
      <div>
        <div className="mb-8 text-center">
          <Typography
            className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl"
            variant="h2"
          >
            Choose Your Role
          </Typography>
          <Typography
            className="mx-auto max-w-2xl text-slate-600"
            variant="body"
          >
            Pay only when you complete an order. No monthly fees, no
            commitments.
          </Typography>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:gap-12">
          <PricingCard
            description="Perfect for poultry farmers selling their flock"
            features={[
              "Pay only on completed orders",
              "No monthly subscription fees",
              "No hidden charges",
              "Transparent pricing",
              "Access to all platform features",
            ]}
            gradient="from-blue-500 to-blue-600"
            icon={Store}
            price={SELLER_SERVICE_FEE}
            title="Seller"
          />
          <PricingCard
            description="Ideal for poultry transporters and buyers"
            features={[
              "Pay only on completed orders",
              "No monthly subscription fees",
              "No hidden charges",
              "Transparent pricing",
              "Access to all platform features",
            ]}
            gradient="from-green-500 to-green-600"
            highlight
            icon={ShoppingCart}
            price={BUYER_SERVICE_FEE}
            title="Buyer"
          />
        </div>
      </div>

      {/* How It Works */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <Typography
            className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl"
            variant="h2"
          >
            How Our Pricing Works
          </Typography>
          <Typography
            className="mx-auto max-w-2xl text-slate-600"
            variant="body"
          >
            Simple, transparent, and fair for everyone
          </Typography>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          <FeatureCard
            description="Sign up for free and start using the platform immediately. No credit card required."
            icon={Users}
            title="1. Sign Up Free"
          />
          <FeatureCard
            description="Create orders or send offers. Use all features without any upfront costs."
            icon={Zap}
            title="2. Use the Platform"
          />
          <FeatureCard
            description="Pay service fees only when an order is successfully completed and delivered."
            icon={DollarSign}
            title="3. Pay Per Order"
          />
        </div>
      </div>

      {/* No Hidden Charges Section */}
      <div className="rounded-2xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-4 shadow-lg sm:p-8">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="shrink-0 rounded-full bg-green-500 p-2.5 shadow-md sm:p-3">
            <CheckCircle2
              className="size-6 text-white sm:size-7"
              strokeWidth={2.5}
            />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <Typography
              className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl"
              variant="h3"
            >
              No Hidden Charges
            </Typography>
            <Typography
              className="text-sm text-slate-700 sm:text-lg"
              variant="body"
            >
              What you see is what you pay. There are no setup fees, no monthly
              subscriptions, no transaction fees beyond the stated service fees,
              and no surprise charges. Our pricing is completely transparent—you
              only pay when you successfully complete an order.
            </Typography>
          </div>
        </div>
      </div>

      {/* Payment Terms */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <Typography
            className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl"
            variant="h2"
          >
            Payment Terms
          </Typography>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <Typography
              className="mb-2 font-semibold text-slate-900"
              variant="h4"
            >
              For Sellers
            </Typography>
            <Typography className="text-sm text-slate-600" variant="body">
              Service fees (Rs {SELLER_SERVICE_FEE.toLocaleString()} seller fee
              + Rs {BUYER_SERVICE_FEE.toLocaleString()} buyer fee) are collected
              from sellers after order completion. The buyer fee is collected
              from the buyer within the order price and paid to the platform by
              the seller.
            </Typography>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <Typography
              className="mb-2 font-semibold text-slate-900"
              variant="h4"
            >
              For Buyers
            </Typography>
            <Typography className="text-sm text-slate-600" variant="body">
              The buyer service fee (Rs {BUYER_SERVICE_FEE.toLocaleString()}) is
              included in the order price and paid to the seller, who then
              remits it to the platform. You pay the seller directly upon
              delivery.
            </Typography>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 p-4 shadow-lg sm:p-8">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="shrink-0 rounded-lg bg-orange-500 p-2 sm:p-3">
            <Zap className="size-4 text-white sm:size-6" strokeWidth={2.5} />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <Typography
              className="mb-2 text-xl font-bold text-slate-900 sm:text-2xl"
              variant="h3"
            >
              Ready to Get Started?
            </Typography>
            <Typography
              className="mb-4 text-sm text-slate-700 sm:text-base"
              variant="body"
            >
              Join thousands of poultry farmers and transporters already using
              VitoFarms platform. Sign up today and start trading with
              transparent, pay-as-you-go pricing.
            </Typography>
            <div className="mt-6 text-center sm:text-left">
              <a
                className="group inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-bold text-white shadow-lg transition-all hover:scale-105 hover:bg-orange-600 hover:shadow-xl"
                href={getSignupUrl(locale)}
              >
                <span>Sign Up Now</span>
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function PricingPage({
  params,
}: {
  params: { locale: string }
}) {
  return <PricingContent locale={params.locale} />
}
