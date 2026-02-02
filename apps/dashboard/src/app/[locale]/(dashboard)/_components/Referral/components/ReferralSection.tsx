/* eslint-disable no-constant-condition, import/order, sort-imports, react/jsx-sort-props */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { type ReactNode, useState } from "react"
import { useTranslation } from "react-i18next"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { useToast } from "@package/ui/toast"
import { Copy, Info, Link2, type LucideIcon, Share2 } from "lucide-react"

import { useLocale } from "@/hooks/useLocale"

interface ReferralSectionProps {
  refKey?: string | null
  isLoading?: boolean
}

export function ReferralSection({
  refKey,
  isLoading = false,
}: ReferralSectionProps): JSX.Element {
  const { toast } = useToast()
  const { locale } = useLocale()
  const { t } = useTranslation("dashboard")
  const [copied, setCopied] = useState(false)

  const getBaseUrl = () => {
    const url = new URL(
      process.env.NEXT_PUBLIC_APP_URL || "https://vitofarms.com"
    )
    // Remove any existing "app." prefix to prevent duplication
    url.hostname = url.hostname.replace(/^app\./i, "")

    if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
      // Add "app." prefix for production
      url.hostname = `app.${url.hostname}`
    }
    return url.toString().replace(/\/$/, "")
  }

  const referralLink = refKey ? `${getBaseUrl()}/${locale}/ref/${refKey}` : ""

  const handleCopy = async () => {
    if (!referralLink) return

    try {
      await navigator.clipboard.writeText(referralLink)
      setCopied(true)
      toast({
        title: t("referral.referralLinkCopied"),
        description: t("referral.shareToStartEarning"),
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      toast({
        title: t("referral.failedToCopy"),
        description: t("referral.tryAgain"),
        variant: "destructive",
      })
    }
  }

  const handleShare = async () => {
    if (!referralLink) return

    if (navigator.share) {
      try {
        await navigator.share({
          title: t("referral.joinVitofarms"),
          text: t("referral.shareText"),
          url: referralLink,
        })
      } catch (err) {
        // console.error("Error sharing:", err)
      }
    } else {
      await handleCopy()
    }
  }

  return (
    <Card className="rounded-2xl border border-gray-100 shadow-lg">
      <CardHeader className="gap-3 border-b border-gray-100 bg-white/70">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              {t("referral.referralLink")}
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
              {t("referral.shareToEarnPrefix")}
              <span className="font-semibold text-orange-600">
                {t("referral.earnMoney")}
              </span>
              {t("referral.shareToEarnSuffix")}
            </CardDescription>
          </div>
          <div className="hidden rounded-full border border-orange-100 bg-orange-50/50 p-3 text-orange-600 md:flex">
            <Link2 className="size-5" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <div className="size-8 animate-spin rounded-full border-4 border-solid border-orange-300 border-t-transparent" />
          </div>
        ) : !refKey ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center">
            <p className="text-base font-semibold text-gray-900">
              {t("referral.referralLinkNotReady")}
            </p>
            <p className="text-sm text-gray-600">
              {t("referral.generateLinkByOnboarding")}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-gray-900">
                <div className="flex items-center gap-2">
                  <Link2 className="size-4 text-orange-500" />
                  {t("referral.yourReferralUrl")}
                </div>
                <ActionTray
                  subtle
                  copied={copied}
                  copiedLabel={t("referral.copied")}
                  copyLabel={t("referral.copyReferralLink")}
                  onCopy={handleCopy}
                  onShare={handleShare}
                  shareLabel={t("referral.shareReferralLink")}
                />
              </div>
              <div className="mt-3 flex flex-col gap-2 rounded-xl bg-gray-900/90 p-3 text-white shadow-inner">
                <p className="break-all font-mono text-sm">{referralLink}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <TipPill
                icon={<Info className="size-4 shrink-0 text-orange-500" />}
                text={t("referral.earn100Farmer")}
              />
              <TipPill
                icon={<Info className="size-4 shrink-0 text-orange-500" />}
                text={t("referral.earn200Transporter")}
              />
              <TipPill
                icon={<Info className="size-4 shrink-0 text-orange-500" />}
                text={t("referral.referBoth300")}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function TipPill({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm">
      {icon}
      {text}
    </span>
  )
}

function ActionTray({
  copied,
  copiedLabel,
  copyLabel,
  onCopy,
  onShare,
  shareLabel,
  subtle = false,
}: {
  copied: boolean
  copiedLabel: string
  copyLabel: string
  onCopy: () => void
  onShare: () => void
  shareLabel: string
  subtle?: boolean
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border p-1.5 ${
        subtle
          ? "border-gray-100 bg-white/70"
          : "border-white/80 bg-white shadow-sm"
      }`}
    >
      <IconBubble
        active={copied}
        icon={Copy}
        label={copied ? copiedLabel : copyLabel}
        onClick={() => void onCopy()}
      />
      <IconBubble
        icon={Share2}
        label={shareLabel}
        onClick={() => void onShare()}
      />
    </div>
  )
}

function IconBubble({
  icon: Icon,
  label,
  onClick,
  active = false,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      aria-label={label}
      type="button"
      className={`inline-flex size-9 items-center justify-center rounded-full border text-sm transition ${
        active
          ? "border-orange-200 bg-orange-50 text-orange-600 shadow-inner"
          : "border-gray-200 bg-white text-gray-600 hover:border-orange-100 hover:bg-orange-50/60 hover:text-orange-600"
      }`}
      onClick={onClick}
    >
      <Icon className="size-4" />
    </button>
  )
}
