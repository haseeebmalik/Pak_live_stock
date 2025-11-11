/* eslint-disable react/no-unescaped-entities */
"use client"

import { useEffect, useMemo, useState } from "react"

import { Button } from "@package/ui/button"
import { Clock, Zap } from "lucide-react"
import { usePathname } from "next/navigation"

type OrdersLaunchTimerProps = {
  launchDate?: Date
  onRegisterClick?: () => void
}

function TimeUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-orange-400/30 to-orange-600/30 blur-md" />
        <div className="relative flex size-16 items-center justify-center rounded-lg bg-gradient-to-br from-white to-orange-50 shadow-lg ring-2 ring-orange-200/50 sm:size-20">
          <span className="text-2xl font-extrabold text-orange-600 sm:text-3xl">
            {value}
          </span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-600 sm:text-sm">
        {label}
      </span>
    </div>
  )
}

export function OrdersLaunchTimer({
  launchDate,
  onRegisterClick,
}: OrdersLaunchTimerProps) {
  // Default to 7 days from now if no date provided
  const defaultLaunchDate = useMemo(
    () => launchDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    [launchDate]
  )

  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  })
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const launch = new Date(defaultLaunchDate).getTime()
      const difference = launch - now

      if (difference <= 0) {
        setIsExpired(true)
        return {
          days: "00",
          hours: "00",
          minutes: "00",
          seconds: "00",
        }
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      )
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      return {
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      }
    }

    setTimeLeft(calculateTimeLeft())
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    return () => clearInterval(timer)
  }, [defaultLaunchDate])

  const getAppBaseUrl = () => {
    const url = new URL(process.env.NEXT_PUBLIC_APP_URL!)
    if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
      url.hostname = `app.${url.hostname}`
    }
    return url.toString()
  }

  const pathname = usePathname()
  const locale = pathname.split("/")[1] || "en"

  const defaultRedirectToSignup = () => {
    const base = getAppBaseUrl()
    window.location.href = `${base}${locale}/signup`
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 shadow-xl sm:p-8">
      {/* Animated background elements */}
      <div className="absolute -right-12 -top-12 size-32 animate-pulse rounded-full bg-orange-200/40 blur-3xl" />
      <div
        className="absolute -bottom-12 -left-12 size-40 animate-pulse rounded-full bg-amber-200/40 blur-3xl"
        style={{ animationDelay: "1s" }}
      />

      {/* Decorative pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ea580c' fill-opacity='0.4'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20h18v-2h-20v2h20v-2h-20v2h20v-2h-20v2h20v-2h-20v2h20v-2h-20v2h20v-2h-20v2h20v-2h-20z'/%3E%3C/g%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-bold text-white shadow-lg">
            <Clock className="size-4 animate-pulse" />
            <span>Orders Launch Countdown</span>
          </div>
          <h2 className="mb-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {isExpired ? (
              "Orders Are Live! 🎉"
            ) : (
              <>
                Register Now &{" "}
                <span className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  Get Ready
                </span>
              </>
            )}
          </h2>
          <p className="mx-auto max-w-md text-sm text-slate-600 sm:text-base">
            {isExpired
              ? "Start placing your orders now!"
              : "Secure your spot before orders go live. Early registrants get priority access and exclusive benefits!"}
          </p>
        </div>

        {/* Countdown Timer */}
        {!isExpired && (
          <div className="mb-6 flex items-center justify-center gap-3 sm:gap-6">
            <TimeUnit label="Days" value={timeLeft.days} />
            <div className="text-2xl font-bold text-orange-400 sm:text-3xl">
              :
            </div>
            <TimeUnit label="Hours" value={timeLeft.hours} />
            <div className="text-2xl font-bold text-orange-400 sm:text-3xl">
              :
            </div>
            <TimeUnit label="Minutes" value={timeLeft.minutes} />
            <div className="text-2xl font-bold text-orange-400 sm:text-3xl">
              :
            </div>
            <TimeUnit label="Seconds" value={timeLeft.seconds} />
          </div>
        )}

        {/* Urgency Message */}
        {!isExpired && (
          <div className="mb-6 rounded-lg bg-gradient-to-r from-red-50 to-orange-50 p-4 text-center ring-2 ring-orange-200/50">
            <p className="text-sm font-semibold text-slate-800 sm:text-base">
              ⚡ <span className="text-red-600">Limited Time:</span> Register
              now to ensure you're first to know when orders start!
            </p>
          </div>
        )}

        {/* CTA Button */}
        <div className="flex justify-center">
          <Button
            className="group relative overflow-hidden bg-orange-600 text-base font-semibold text-white shadow-lg transition-all hover:scale-105 hover:bg-orange-700 hover:shadow-xl sm:text-lg"
            size="lg"
            onClick={onRegisterClick ?? defaultRedirectToSignup}
          >
            <span className="relative z-10 flex items-center gap-2">
              <Zap className="size-5" />
              {isExpired
                ? "Start Ordering Now"
                : "Register Now - It&#39;s Free!"}
            </span>
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 transition-transform duration-1000 group-hover:translate-x-full" />
          </Button>
        </div>

        {/* Additional benefit text */}
        {!isExpired && (
          <p className="mt-4 text-center text-xs text-slate-500 sm:text-sm">
            ✨ Early registrants get priority support and exclusive early-bird
            pricing
          </p>
        )}
      </div>
    </section>
  )
}
