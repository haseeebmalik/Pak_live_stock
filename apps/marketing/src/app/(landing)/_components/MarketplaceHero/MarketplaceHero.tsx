"use client"

import { Button } from "@package/ui/button"

type MarketplaceHeroProps = {
  onBecomeSeller?: () => void
  onBecomeBuyer?: () => void
}

function AnimatedRoad() {
  return (
    <div className="absolute inset-x-0 -bottom-2 h-1 overflow-hidden rounded-full bg-white/30">
      <div
        className="h-full animate-pulse bg-white/60"
        style={{
          animation: "roadMove 2s linear infinite",
          background:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 8px, white 8px, white 12px)",
        }}
      />
    </div>
  )
}

export function MarketplaceHero({
  onBecomeBuyer,
  onBecomeSeller,
}: MarketplaceHeroProps) {
  const getAppBaseUrl = () => {
    const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
    if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
      url.hostname = `app.${url.hostname}`
    }
    return url.toString()
  }

  const defaultRedirectToSignin = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}signin`
  }

  return (
    <>
      <style jsx>{`
        @keyframes roadMove {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
      <section className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="space-y-3">
            <h1 className="flex flex-col items-center gap-2 text-2xl font-bold tracking-tight sm:flex-row sm:justify-center sm:gap-3 sm:text-3xl lg:text-4xl">
              <span>Farms to Market — Lets Connect</span>
              <div className="relative inline-block">
                <span className="animate-bounce text-3xl sm:text-4xl">🚛</span>
                <AnimatedRoad />
              </div>
            </h1>

            <p className="mx-auto max-w-2xl text-sm text-orange-100/95 sm:text-base">
              Get competitive bids from verified farms for bulk orders of
              chicks, eggs, and milk.
              <span className="font-semibold">
                {" "}
                Start trading in Pakistan&apos;s largest livestock marketplace.
              </span>
            </p>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center sm:gap-3 sm:pt-4">
              <Button
                className="group border-2 border-white bg-white text-base font-extrabold text-orange-600 transition-all hover:scale-105 hover:bg-orange-50 hover:text-orange-700 sm:text-lg"
                size="lg"
                onClick={onBecomeSeller ?? defaultRedirectToSignin}
              >
                <span className="flex items-center gap-2 text-lg sm:text-lg">
                  🏪 List Your Farm
                </span>
              </Button>
              <Button
                className="group border-2 border-white bg-white text-base font-extrabold text-orange-600 transition-all hover:scale-105 hover:bg-orange-50 hover:text-orange-700 sm:text-lg"
                size="lg"
                onClick={onBecomeBuyer ?? defaultRedirectToSignin}
              >
                <span className="flex items-center gap-2 text-lg sm:text-lg">
                  🛒 Start Buying Now
                </span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
