/* eslint-disable react/no-unescaped-entities */
"use client"

import { useEffect, useMemo, useState } from "react"

import { Button } from "@package/ui/button"
import { Clock, Sparkles, Zap } from "lucide-react"
import { usePathname } from "next/navigation"

type OrdersLaunchTimerProps = {
  launchDate?: Date
  onRegisterClick?: () => void
}

function TimeUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-lg bg-white/40 blur-md" />
        <div className="relative flex size-12 items-center justify-center rounded-lg bg-white/80 shadow-lg ring-2 ring-white/50 sm:size-14">
          <span className="text-lg font-extrabold text-black sm:text-xl">
            {value}
          </span>
        </div>
      </div>
      <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-black sm:text-xs">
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

  const formattedLaunchDate = useMemo(
    () =>
      defaultLaunchDate.toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [defaultLaunchDate]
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
    <>
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
      <section className="relative overflow-hidden rounded-xl border border-yellow-200/60 bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-300 p-6 text-black shadow-[0_8px_24px_rgba(234,179,8,0.25)] sm:p-8">
        {/* Static background elements */}
        <div className="absolute -right-6 -top-6 size-20 rotate-12 rounded-full bg-white/30 blur-2xl" />
        <div className="absolute -bottom-8 -left-6 size-24 rounded-full bg-white/30 blur-2xl" />

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-6 text-center">
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className="float text-3xl sm:text-4xl">🎉</span>
              <div className="flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/20 px-4 py-2 shadow-lg backdrop-blur-sm">
                <Sparkles className="size-4 text-black sm:size-5" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-black sm:text-sm">
                  Orders Launch
                </span>
                <Clock className="size-4 text-black sm:size-5" />
              </div>
              <span
                className="float text-3xl sm:text-4xl"
                style={{ animationDelay: "1s" }}
              >
                ✨
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="mb-3 text-2xl font-black leading-tight text-black drop-shadow-lg sm:text-3xl lg:text-4xl">
              <span className="block">Registration is Open Now!</span>
              <span className="block text-black">
                Orders launch on {formattedLaunchDate}
              </span>
            </h1>

            {/* Subheading */}
            <p className="mx-auto max-w-2xl text-sm font-semibold text-black sm:text-base">
              <span className="mr-1.5 inline-block text-lg sm:text-xl">🚀</span>
              Sign up today to secure your spot! Register now for early access.
              Orders go live on{" "}
              <span className="font-bold decoration-2 ">
                {formattedLaunchDate}
              </span>{" "}
              — Don't miss out on the best Poultry Marketplace out there!
            </p>
          </div>

          {/* Countdown Timer */}
          {!isExpired && (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-center gap-2 sm:flex-nowrap sm:gap-3">
                <TimeUnit label="Days" value={timeLeft.days} />
                <span
                  aria-hidden
                  className="text-lg font-bold text-black sm:text-xl"
                >
                  :
                </span>
                <TimeUnit label="Hours" value={timeLeft.hours} />
                <span
                  aria-hidden
                  className="text-lg font-bold text-black sm:text-xl"
                >
                  :
                </span>
                <TimeUnit label="Minutes" value={timeLeft.minutes} />
                <span
                  aria-hidden
                  className="text-lg font-bold text-black sm:text-xl"
                >
                  :
                </span>
                <TimeUnit label="Seconds" value={timeLeft.seconds} />
              </div>
              <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-black sm:text-sm">
                Time remaining until orders go live
              </p>
            </>
          )}

          {/* CTA Button */}
          <div className="flex justify-center">
            <Button
              className="group relative overflow-hidden border border-yellow-600 bg-yellow-500 text-base font-extrabold text-black shadow-lg transition-all hover:bg-yellow-400 hover:shadow-xl sm:text-lg"
              size="lg"
              onClick={onRegisterClick ?? defaultRedirectToSignup}
            >
              <span className="relative z-10 flex items-center gap-2">
                <Zap className="size-5" />
                {isExpired ? "Start Ordering Now" : "Sign Up Now - It's Free!"}
              </span>
            </Button>
          </div>

          {/* Additional benefit text */}
          {!isExpired && (
            <p className="mt-4 text-center text-xs text-black sm:text-sm">
              ✨ Early registrants get priority support and exclusive benefits
            </p>
          )}
        </div>
      </section>
    </>
  )
}
