"use client"

import { Button } from "@package/ui/button"

type PartnerBannerProps = {
  onClick?: () => void
}

export function PartnerBanner({ onClick }: PartnerBannerProps) {
  const getAppBaseUrl = () => {
    const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
    if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
      url.hostname = `app.${url.hostname}`
    }
    return url.toString()
  }

  const defaultRedirect = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}signin`
  }

  return (
    <section className="relative overflow-hidden rounded-xl border border-yellow-200/60 bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-300 p-3 text-slate-900 shadow-[0_8px_24px_rgba(234,179,8,0.25)] sm:p-4">
      <div className="absolute -right-6 -top-6 size-20 rotate-12 rounded-full bg-white/30 blur-2xl" />
      <div className="absolute -bottom-8 -left-6 size-24 rounded-full bg-white/30 blur-2xl" />

      <div className="relative z-10 flex flex-col items-center justify-between gap-2 sm:flex-row">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <p className="text-sm font-semibold sm:text-base">
            <span className="mr-1 align-[-2px] text-xl sm:text-2xl">💰</span>
            Partner with us and <span>earn commission on every order</span>.
          </p>
        </div>
        <Button
          className="w-full border border-yellow-600 bg-yellow-500 text-sm font-extrabold text-slate-900 hover:bg-yellow-400 sm:w-auto sm:text-base"
          size="sm"
          onClick={onClick ?? defaultRedirect}
        >
          Become a partner
        </Button>
      </div>
    </section>
  )
}
