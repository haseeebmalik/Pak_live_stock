/* eslint-disable react/jsx-max-depth*/
"use client"

import { Button } from "@package/ui/button"
import { usePathname } from "next/navigation"

type MarketplaceHeroProps = {
  onBecomeSeller?: () => void
  onBecomeBuyer?: () => void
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
        .road-animation {
          position: absolute;
          bottom: -4px;
          left: 0;
          right: 0;
          height: 2px;
          overflow: hidden;
          border-radius: 2px;
        }
        .road-animation::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: repeating-linear-gradient(
            90deg,
            transparent 0px,
            transparent 8px,
            rgb(34 197 94) 8px,
            rgb(34 197 94) 12px
          );
          animation: roadMove 2s linear infinite;
        }
      `}</style>
      <section className="relative bg-white">
        {/* Top Content Section */}
        <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-12">
          <h1 className="mb-4 flex flex-col items-center gap-2 text-2xl font-black leading-tight text-gray-900 sm:flex-row sm:justify-center sm:gap-3 sm:text-3xl lg:text-4xl">
            <span>Farms to Market — Lets Connect</span>
            <div className="relative inline-block">
              <span className="text-3xl sm:text-4xl lg:text-5xl">🚛</span>
              <div className="road-animation" />
            </div>
          </h1>

          <p className="mx-auto mb-4 max-w-2xl text-sm text-gray-600 sm:text-base">
            Connect directly with nearby poultry farms and secure best pricing
            on bulk orders of premium live chicken.
            <span>
              {" "}
              Farmers enjoy unlimited orders while poultry transporters and
              businesses get the best market prices.
            </span>
          </p>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
            <Button
              className="rounded-full bg-gradient-to-r from-green-400 via-green-500 to-green-600 px-8 py-6 text-base font-semibold text-white shadow-lg transition-all hover:from-green-500 hover:via-green-600 hover:to-green-700 hover:shadow-xl sm:text-lg"
              size="lg"
              onClick={onBecomeBuyer ?? defaultRedirectToBuyerSignup}
            >
              Become A Buyer
            </Button>
            <Button
              className="rounded-full bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 border border-gray-300 px-8 py-6 text-base font-semibold text-gray-900 shadow-lg transition-all hover:from-gray-100 hover:via-gray-200 hover:to-gray-300 hover:shadow-xl sm:text-lg"
              size="lg"
              onClick={onBecomeSeller ?? defaultRedirectToSellerSignup}
            >
              Become A Seller
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
