import { areOrdersOpen } from "@package/utils"

import type { Metadata } from "next"

import { PaymentSuccessDialog } from "@/app/[locale]/(dashboard)/_components/PaymentSuccessDialog/PaymentSuccessDialog"

import { PendingActionRedirect } from "./_components/PendingActionRedirect"
import { RoleBasedRedirect } from "./_components/RoleBasedRedirect"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard",
}

// Helper to build partnership URL on marketing site
function getPartnershipUrl() {
  // Use explicit marketing URL if provided
  if (process.env.NEXT_PUBLIC_MARKETING_APP_URL) {
    const url = new URL(process.env.NEXT_PUBLIC_MARKETING_APP_URL)
    // Ensure no trailing slash, then append partnership path
    return url.toString().replace(/\/$/, "") + "/partnership"
  }

  // Derive from app URL as fallback
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const url = new URL(appUrl)

  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    // Remove 'app.' subdomain to get marketing site
    url.hostname = url.hostname.replace(/^app\./, "")
  } else {
    // In development, marketing site is typically on port 3001
    url.port = "3001"
  }

  return url.toString().replace(/\/$/, "") + "/partnership"
}

// type DashboardPageProps = {
//   params: {
//     locale: string
//   }
//   searchParams?: {
//     billing: string
//   }
// }

export default function DashboardPage({
  searchParams,
}: {
  searchParams?: { billing?: string }
}) {
  const ordersOpen = areOrdersOpen()
  const partnershipUrl = getPartnershipUrl()

  return (
    <>
      {/* Announcement card for orders launch – shown only on main dashboard page */}
      {!ordersOpen && (
        <div className="border-b bg-background">
          <div className="container mx-auto px-4 py-3">
            <section className="relative overflow-hidden rounded-2xl border border-yellow-200/60 bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-300 p-4 text-black shadow-[0_8px_24px_rgba(234,179,8,0.25)] sm:p-5">
              {/* Soft glow accents */}
              <div className="pointer-events-none absolute -right-6 -top-6 size-16 rotate-12 rounded-full bg-white/30 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-8 -left-6 size-20 rounded-full bg-white/30 blur-2xl" />

              <div className="relative z-10 flex flex-col items-center gap-2 text-center text-sm sm:text-base">
                <div className="flex items-center gap-2 font-extrabold text-black">
                  <span
                    className="animate-bounce text-xl sm:text-2xl"
                    style={{ animationDuration: "2s" }}
                  >
                    🎉
                  </span>
                  <span className="text-base sm:text-lg">
                    Orders opening&nbsp;on 7th Jan 2026
                  </span>
                </div>
                <p className="mx-auto max-w-2xl text-xs font-medium text-black/90 sm:text-sm">
                  Start earning from the start of New Year 2026.
                  <span className="mt-1 block">
                    Till then, share your referral link with poultry farmers and
                    poultry transporters so the day they start, you start
                    earning too.
                  </span>
                </p>
                <div className="mt-2 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
                  <a
                    className="inline-flex w-full items-center justify-center rounded-full bg-black/80 px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-black sm:w-auto sm:px-6 sm:py-2.5 sm:text-base"
                    href={partnershipUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Become a partner
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      <div className="container mx-auto space-y-6 px-4 pb-4">
        <PendingActionRedirect />
        <RoleBasedRedirect />
        <section>
          <PaymentSuccessDialog billing={searchParams?.billing} />
        </section>
      </div>
    </>
  )
}
