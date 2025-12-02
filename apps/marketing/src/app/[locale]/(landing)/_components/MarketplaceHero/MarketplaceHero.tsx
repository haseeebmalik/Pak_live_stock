/* eslint-disable react/jsx-max-depth*/
"use client"

import { Button } from "@package/ui/button"
import { usePathname } from "next/navigation"

type MarketplaceHeroProps = {
  onBecomeSeller?: () => void
  onBecomeBuyer?: () => void
}

function AnimatedRoad() {
  return (
    <div className="absolute inset-x-0 -bottom-2 h-1 overflow-hidden rounded-full bg-black/30">
      <div
        className="h-full animate-pulse bg-black/60"
        style={{
          animation: "roadMove 2s linear infinite",
          background:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 8px, rgb(0 0 0) 8px, rgb(0 0 0) 12px)",
        }}
      />
    </div>
  )
}

function WhiteChickIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 192 192"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* White chicken body */}
      <g transform="translate(96, 96)">
        {/* Chicken body */}
        <ellipse cx="0" cy="8" fill="#ffffff" rx="35" ry="28" />

        {/* Chicken head */}
        <circle cx="-15" cy="-25" fill="#ffffff" r="18" />

        {/* Beak */}
        <polygon fill="#f59e0b" points="-28,-25 -38,-22 -32,-28" />

        {/* Comb (top of head) */}
        <path
          d="M -25,-40 Q -20,-45 -15,-40 Q -10,-45 -5,-40 Q 0,-45 5,-40"
          fill="none"
          stroke="#ef4444"
          strokeLinecap="round"
          strokeWidth="3"
        />

        {/* Eye */}
        <circle cx="-20" cy="-28" fill="#020817" r="3" />

        {/* Wing detail */}
        <ellipse cx="8" cy="0" fill="#e5e7eb" opacity="0.7" rx="12" ry="20" />

        {/* Tail feathers */}
        <path
          d="M 25,0 Q 35,-10 45,-5 Q 40,5 35,10 Q 30,5 25,8"
          fill="#e5e7eb"
        />

        {/* Legs */}
        <rect fill="#f59e0b" height="15" width="3" x="-8" y="32" />
        <rect fill="#f59e0b" height="15" width="3" x="5" y="32" />

        {/* Feet */}
        <path
          d="M -10,47 L -15,52 M -8,47 L -8,52 M -6,47 L -3,52"
          stroke="#f59e0b"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          d="M 3,47 L -2,52 M 5,47 L 5,52 M 7,47 L 10,52"
          stroke="#f59e0b"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </g>
    </svg>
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

  const pathname = usePathname()
  const locale = pathname.split("/")[1] || "en"

  const defaultRedirectToBuyerSignup = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}${locale}/signup`
  }

  const defaultRedirectToSellerSignup = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}${locale}/signup?seller=true`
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
      <section className="relative overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-orange-100 to-orange-200 p-4 text-slate-900 shadow-md sm:p-6">
        {/* Static background elements */}
        <div className="absolute -right-6 -top-6 size-20 rotate-12 rounded-full bg-white/30 blur-2xl" />
        <div className="absolute -bottom-8 -left-6 size-24 rounded-full bg-white/30 blur-2xl" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="space-y-3">
            <h1 className="flex flex-col items-center gap-2 text-2xl font-black leading-tight text-black drop-shadow-lg sm:flex-row sm:justify-center sm:gap-3 sm:text-3xl lg:text-4xl">
              <span>Farms to Market — Lets Connect</span>
              <div className="relative inline-block">
                <span className="animate-bounce text-3xl sm:text-4xl">🚛</span>
                <AnimatedRoad />
              </div>
            </h1>

            <p className="mx-auto max-w-2xl text-sm text-black sm:text-base">
              Connect directly with nearby poultry farms and secure best pricing
              on bulk orders of premium live chicken.
              <span>
                {" "}
                Farmers enjoy unlimited orders while buyers get the best market
                prices.
              </span>
            </p>

            <p className="mx-auto max-w-2xl text-sm font-semibold text-black sm:text-base">
              💰 Sign up now and{" "}
              <span className="underline decoration-2 underline-offset-2">
                save money
              </span>
            </p>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center sm:gap-3 sm:pt-4">
              <Button
                className="group relative w-full overflow-hidden border border-yellow-400 bg-yellow-200 text-base font-extrabold text-black shadow-lg transition-all hover:bg-yellow-300 hover:shadow-xl sm:w-auto sm:text-lg"
                size="lg"
                onClick={onBecomeBuyer ?? defaultRedirectToBuyerSignup}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <span className="text-2xl sm:text-lg">🚛</span>
                  Become A Buyer
                </span>
              </Button>
              <Button
                className="group relative w-full overflow-hidden border-2 border-orange-200 bg-gradient-to-br from-orange-50 via-orange-100 to-orange-200 text-base font-extrabold text-black transition-all hover:scale-105 hover:from-orange-100 hover:via-orange-200 hover:to-orange-300 sm:w-auto sm:text-lg"
                size="lg"
                onClick={onBecomeSeller ?? defaultRedirectToSellerSignup}
              >
                <span className="flex items-center justify-center gap-2">
                  <span className="flex size-6 items-center justify-center sm:size-5">
                    <WhiteChickIcon className="size-full" />
                  </span>
                  Become A Seller
                </span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
