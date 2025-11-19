/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useToast } from "@package/ui/toast"
import { Copy, Play, RefreshCw, Share2, Truck, X } from "lucide-react"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"

type SellerTransportCodeDisplayProps = {
  orderId: string
  driverCode?: string
  codeGeneratedAt?: string
  codeExpiresAt?: string
  isCodeVerified?: boolean
  driverName?: string
  driverPhone?: string
  onCodeRegenerated?: () => void
}

export function SellerTransportCodeDisplay({
  orderId,
  driverCode,
  codeGeneratedAt,
  isCodeVerified,
  driverName,
  driverPhone,
  onCodeRegenerated,
}: SellerTransportCodeDisplayProps) {
  const { toast } = useToast()
  const { user } = useAuth()
  const [isClosed, setIsClosed] = useState(false)

  const utils = api.useUtils()

  // Normalize phone numbers for comparison (remove spaces, dashes, etc.)
  const normalizePhone = (phone: string | undefined | null): string => {
    if (!phone) return ""
    return phone.replace(/\D/g, "") // Remove all non-digits
  }

  // Normalize names for comparison (trim and lowercase)
  const normalizeName = (name: string | undefined | null): string => {
    if (!name) return ""
    return name.trim().toLowerCase()
  }

  // Determine if the driver is the seller themselves
  // Compare normalized phone numbers and names to handle formatting differences
  const isSellerDriver =
    user &&
    driverName &&
    driverPhone &&
    normalizeName(user.name) === normalizeName(driverName) &&
    normalizePhone(user.phone) === normalizePhone(driverPhone)

  // Reset closed state on mount/reload - card always appears on page load
  useEffect(() => {
    setIsClosed(false)
  }, [driverCode, orderId])

  const handleClose = () => {
    setIsClosed(true)
  }

  const regenerateCode = api.seller.regenerateTransportCode.useMutation({
    onSuccess: () => {
      toast({
        title: "Code regenerated",
        description: "A new verification code has been generated.",
      })
      void utils.seller.getOrderDetail.invalidate({ orderId })
      onCodeRegenerated?.()
    },
    onError: (error) => {
      toast({
        title: "Cannot regenerate code",
        description:
          error.message ||
          "Code can only be regenerated after it expires and is not verified.",
        variant: "destructive",
      })
    },
  })

  // Show toast when code is first displayed (not verified)
  useEffect(() => {
    if (driverCode && !isCodeVerified && codeGeneratedAt) {
      toast({
        title: "Code generated",
        description:
          "This code is valid for 10 minutes. Share it with your driver.",
      })
    }
  }, [driverCode, isCodeVerified, codeGeneratedAt, toast])

  const getVerificationLink = () => {
    if (!driverCode) return ""
    const baseUrl = window.location.origin
    const locale = window.location.pathname.split("/")[1] || "en"
    return `${baseUrl}/${locale}/transport/verify/${driverCode}`
  }

  const handleCopyLink = () => {
    if (!driverCode) return

    const link = getVerificationLink()

    navigator.clipboard.writeText(link).then(
      () => {
        toast({
          title: "Link copied",
          description: "Driver verification link has been copied to clipboard.",
        })
      },
      () => {
        toast({
          title: "Error",
          description: "Failed to copy link",
          variant: "destructive",
        })
      }
    )
  }

  const handleShare = async () => {
    if (!driverCode) return

    const link = getVerificationLink()
    const shareText = `Driver verification link for order ${orderId}. Use this link to verify and access order details.`

    // Check if Web Share API is available
    if ("share" in navigator && navigator.share) {
      try {
        await navigator.share({
          title: "Driver Verification Link",
          text: shareText,
          url: link,
        })
        toast({
          title: "Link shared",
          description: "Driver verification link has been shared successfully.",
        })
      } catch (error) {
        // User cancelled or error occurred
        if (error instanceof Error && error.name !== "AbortError") {
          // If share failed, fallback to copy
          handleCopyLink()
        }
      }
    } else {
      // Fallback to copy if Share API is not available
      handleCopyLink()
    }
  }

  const handleRegenerate = () => {
    regenerateCode.mutate({ orderId })
  }

  const startDispatch = api.seller.startDispatch.useMutation({
    onSuccess: () => {
      toast({
        title: "Dispatch started",
        description: "Your dispatch has been started. Order status updated.",
      })
      void utils.seller.getOrderDetail.invalidate({ orderId })
      onCodeRegenerated?.()
    },
    onError: (error) => {
      toast({
        title: "Cannot start dispatch",
        description: error.message || "Failed to start dispatch",
        variant: "destructive",
      })
    },
  })

  const handleStartDispatch = () => {
    startDispatch.mutate({ orderId })
  }

  // Hide card if code is verified or if closed
  if (!driverCode || isClosed || isCodeVerified) {
    return null
  }

  // If seller is driver, show simplified UI with Start Dispatch button
  if (isSellerDriver) {
    return (
      <Card className="relative border-l-4 border-l-orange-500 shadow-lg">
        {/* Close button */}
        <button
          aria-label="Close"
          className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
          type="button"
          onClick={handleClose}
        >
          <X className="size-4" />
        </button>

        <CardHeader className="border-b bg-gradient-to-r from-orange-50 via-amber-50 to-yellow-50 pr-12">
          <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-orange-900">
            <div className="rounded-full bg-orange-100 p-2">
              <Truck className="size-6 text-orange-600" />
            </div>
            Ready to Start Your Dispatch
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Info */}
            <div className="rounded-lg border border-orange-200 bg-orange-50/50 p-4">
              <p className="text-sm text-orange-800">
                <strong>You are the driver.</strong> Click the button below to
                start your dispatch and update the order status.
              </p>
            </div>

            {/* Start Dispatch Button */}
            <Button
              className="h-12 w-full bg-gradient-to-r from-orange-600 to-orange-500 font-semibold text-white shadow-lg hover:from-orange-700 hover:to-orange-600 hover:shadow-xl disabled:opacity-50"
              disabled={startDispatch.isPending}
              onClick={handleStartDispatch}
            >
              {startDispatch.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Starting Dispatch...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Play className="size-5" />
                  Start Dispatch
                </span>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Third-party driver - show code verification UI
  return (
    <Card className="relative border-l-4 border-l-orange-500 shadow-lg">
      {/* Close button */}
      <button
        aria-label="Close"
        className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
        type="button"
        onClick={handleClose}
      >
        <X className="size-4" />
      </button>

      <CardHeader className="border-b bg-gradient-to-r from-orange-50 via-amber-50 to-yellow-50 pr-12">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-orange-900">
          <div className="rounded-full bg-orange-100 p-2">
            <Truck className="size-6 text-orange-600" />
          </div>
          Driver Verification Code
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Code Display */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">
              Verification Code
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 rounded-lg border-2 border-orange-200 bg-orange-50 px-4 py-3 text-center font-mono text-2xl font-bold tracking-wider text-orange-900">
                {driverCode}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              className="flex-1 border-2 hover:border-orange-300 hover:bg-orange-50"
              variant="outline"
              onClick={handleShare}
            >
              <Share2 className="mr-2 size-4" />
              Share Link
            </Button>
            <Button
              className="flex-1 border-2 hover:border-orange-300 hover:bg-orange-50"
              variant="outline"
              onClick={handleCopyLink}
            >
              <Copy className="mr-2 size-4" />
              Copy Link
            </Button>
            <Button
              className="flex-1 border-2 hover:border-orange-300 hover:bg-orange-50"
              disabled={regenerateCode.isPending}
              variant="outline"
              onClick={handleRegenerate}
            >
              <RefreshCw
                className={`mr-2 size-4 ${regenerateCode.isPending ? "animate-spin" : ""}`}
              />
              {regenerateCode.isPending ? "Regenerating..." : "Regenerate Code"}
            </Button>
          </div>

          {/* Info */}
          <div className="rounded-lg border border-orange-200 bg-orange-50/50 p-3">
            <p className="text-xs text-orange-800">
              Share the verification link with your driver within the next 10
              minutes. Code is valid for 10 minutes.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
