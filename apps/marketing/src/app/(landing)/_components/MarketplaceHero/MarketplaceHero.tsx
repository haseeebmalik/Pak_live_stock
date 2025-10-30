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
      <section className="relative overflow-hidden rounded-2xl bg-orange-600 p-6 text-white shadow-2xl sm:p-10">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="space-y-4">
            <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              <span>Farms to Market — Lets Connect</span>
              <div className="relative inline-block">
                <span className="animate-bounce text-4xl sm:text-5xl lg:text-6xl">
                  🚛
                </span>
                <AnimatedRoad />
              </div>
            </h1>
            <p className="max-w-none text-base text-orange-100/95 sm:text-lg">
              Connect buyers with verified farms for bulk orders of chicks,
              eggs, and milk. Place your requirements, receive competitive bids
              from farms nearby, and build reliable supply relationships—all in
              one place.
            </p>
            <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:pt-8">
              <Button
                className="md:text-md border border-orange-200 bg-orange-100 text-base font-bold text-orange-700 shadow-lg hover:bg-orange-200 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-orange-600"
                size="lg"
                onClick={onBecomeSeller ?? defaultRedirectToSignin}
              >
                Become a seller
              </Button>
              <Button
                className="md:text-md border-orange-700 bg-orange-700 text-base font-bold text-white hover:bg-orange-800 hover:text-white"
                size="lg"
                variant="outline"
                onClick={onBecomeBuyer ?? defaultRedirectToSignin}
              >
                Become a buyer
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
