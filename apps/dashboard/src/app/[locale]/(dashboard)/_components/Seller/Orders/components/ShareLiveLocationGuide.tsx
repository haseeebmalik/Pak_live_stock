/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/jsx-max-depth */
"use client"

import { Button } from "@package/ui/button"
import { MessageCircle } from "lucide-react"

type ShareLiveLocationGuideProps = {
  phone?: string
  countryCode?: string
  title?: string
  description?: string
  buttonLabel?: string
}

export function ShareLiveLocationGuide({
  phone,
  countryCode = "+92",
  title = "Share your live location with the buyer",
  description = "Send your live WhatsApp location so the buyer can track your progress and stay ready to receive the order.",
  buttonLabel = "Share Live Location with Buyer",
}: ShareLiveLocationGuideProps) {
  if (!phone) {
    return null
  }

  const handleShare = () => {
    const sanitizedPhone = phone.startsWith("+")
      ? phone
      : `${countryCode}${phone}`
    const phoneDigits = sanitizedPhone.replace(/[^0-9]/g, "")
    const whatsappUrl = `https://wa.me/${phoneDigits}`
    window.open(whatsappUrl, "_blank")
  }

  return (
    <div className="space-y-3 rounded-xl border border-green-200 bg-green-50/60 p-4">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-green-900">{title}</p>
        <p className="text-xs text-green-700">{description}</p>
      </div>
      <Button
        className="w-full bg-green-600 text-white hover:bg-green-700 md:w-auto"
        onClick={handleShare}
      >
        <MessageCircle className="mr-2 size-4" />
        {buttonLabel}
      </Button>
      <div className="space-y-1.5 rounded-lg border border-green-100 bg-white/60 p-3 text-xs text-green-800">
        <p className="font-semibold text-green-900">How to share:</p>
        <ol className="list-inside list-decimal space-y-1.5">
          <li>Tap the button above to open WhatsApp chat with the buyer</li>
          <li>
            Tap the <strong>attachment icon</strong> (📎)
          </li>
          <li>
            Select <strong>"Location"</strong>
          </li>
          <li>
            Choose <strong>"Share Live Location"</strong>
          </li>
          <li>Select the duration (8 hours recommended)</li>
          <li>
            Tap <strong>"Send"</strong> to share it
          </li>
        </ol>
        <p className="text-green-700">
          This keeps the buyer informed while you&apos;re on the way.
        </p>
        <p className="rounded-md border border-dashed border-green-200 bg-green-50/80 p-2 text-[11px] font-semibold text-orange-600">
          If you haven&apos;t shared your live location yet, please do it now
          before tapping <strong>Mark as Arrived</strong> so the buyer get ready
          to receive the order.
        </p>
      </div>
    </div>
  )
}
