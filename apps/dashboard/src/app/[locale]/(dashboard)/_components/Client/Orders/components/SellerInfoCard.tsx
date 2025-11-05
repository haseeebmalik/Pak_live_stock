"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Award,
  Building2,
  CheckCircle,
  Copy,
  MapPin,
  Navigation,
  Phone,
  User,
} from "lucide-react"

import {
  formatSellerLevel,
  getSellerLevelStyle,
} from "@/lib/ui/sellerLevelStyles"

interface SellerInfo {
  id: string
  name: string
  level: string
  farmName: string
  farmLocation: string
  phone: string
  sellerProvince?: string
  sellerDistrict?: string
  sellerTehsil?: string
  sellerLocation?: string
  sellerRating?: number | null
  sellerReviewCount?: number
  joinedDate?: string
}

interface SellerInfoCardProps {
  sellerInfo: SellerInfo
}

function PhoneSection({
  phone,
  copied,
  onCopyPhone,
}: {
  phone: string
  copied: boolean
  onCopyPhone: () => void
}) {
  return (
    <div className="flex items-center gap-3">
      <Phone className="size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Phone
        </p>
        <div className="flex items-center gap-2">
          <p className="break-words text-sm text-gray-700">{phone}</p>
          <Button
            className="size-6 p-0 hover:bg-gray-100"
            size="sm"
            title={copied ? "Copied!" : "Copy phone number"}
            variant="ghost"
            onClick={onCopyPhone}
          >
            {copied ? (
              <CheckCircle className="size-3 text-green-600" />
            ) : (
              <Copy className="size-3 text-muted-foreground" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

function FarmInfoSection({
  farmName,
  farmLocation,
  sellerProvince,
  sellerDistrict,
  sellerTehsil,
  sellerLocation,
}: {
  farmName: string
  farmLocation: string
  sellerProvince?: string
  sellerDistrict?: string
  sellerTehsil?: string
  sellerLocation?: string
}) {
  const capitalizeWord = (value?: string) =>
    value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : ""
  const addressParts = [
    capitalizeWord(sellerTehsil || ""),
    capitalizeWord(sellerDistrict || ""),
    capitalizeWord(sellerProvince || ""),
  ].filter(Boolean)
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <Building2 className="mt-1 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Farm Name
          </p>
          <p className="break-words text-sm text-gray-700">{farmName}</p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Location
          </p>
          <p className="break-words text-sm text-gray-700">
            {addressParts.length > 0 ? addressParts.join(", ") : farmLocation}
          </p>
          {(sellerLocation || farmLocation) && (
            <div className="mt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const url =
                    (sellerLocation as string) || (farmLocation as string)
                  if (url) window.open(url, "_blank")
                }}
              >
                <Navigation className="mr-1 size-3" />
                View on Map
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function SellerInfoCard({ sellerInfo }: SellerInfoCardProps) {
  const [copied, setCopied] = useState(false)

  const formatLevel = (level: string) => formatSellerLevel(level)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(sellerInfo.phone)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000) // Reset after 2 seconds
    } catch (err) {
      // Failed to copy phone number - user can manually copy
    }
  }

  const getLevelColor = (level: string) => getSellerLevelStyle(level).badgeClass

  return (
    <Card className="w-full border-l-4 border-l-orange-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-orange-50 to-amber-50 pb-3">
        <CardTitle className="flex items-center gap-2 text-lg text-orange-900">
          <User className="size-5" />
          Seller Information
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Seller Name, Level, and Reviews - Responsive inline layout */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-lg font-semibold text-white">
            {sellerInfo.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h3 className="truncate text-base font-semibold sm:text-lg">
                {sellerInfo.name}
              </h3>
              <Badge className={`${getLevelColor(sellerInfo.level)} border-0`}>
                <Award className="mr-1 size-3" />
                {formatLevel(sellerInfo.level)}
              </Badge>
              {sellerInfo.sellerReviewCount &&
              sellerInfo.sellerReviewCount > 0 ? (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-yellow-50 px-2.5 py-1 text-[11px] font-semibold text-yellow-700 sm:text-xs">
                  <span>⭐</span>
                  <span>
                    {sellerInfo.sellerRating?.toFixed(1) ??
                      sellerInfo.sellerRating ??
                      "-"}{" "}
                    ({sellerInfo.sellerReviewCount})
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600 sm:text-xs">
                  <span>⭐</span>
                  <span>No reviews yet</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content - Responsive Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Column - Farm Information */}
          <FarmInfoSection
            farmLocation={sellerInfo.farmLocation}
            farmName={sellerInfo.farmName}
            sellerDistrict={sellerInfo.sellerDistrict}
            sellerLocation={sellerInfo.sellerLocation}
            sellerProvince={sellerInfo.sellerProvince}
            sellerTehsil={sellerInfo.sellerTehsil}
          />

          {/* Right Column - Contact Information */}
          <div className="space-y-4">
            <PhoneSection
              copied={copied}
              phone={sellerInfo.phone}
              onCopyPhone={handleCopyPhone}
            />

            {/* Joined Date */}
            {sellerInfo.joinedDate && (
              <div className="text-xs text-muted-foreground">
                <p>Joined: {formatDate(sellerInfo.joinedDate)}</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
