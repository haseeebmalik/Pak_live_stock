"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Award, Building2, Copy, MapPin, Phone, User } from "lucide-react"

interface SellerInfo {
  id: string
  name: string
  level: string
  farmName: string
  farmLocation: string
  phone: string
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
        <p className="text-sm font-medium text-muted-foreground">Phone</p>
        <div className="flex items-center gap-2">
          <p className="break-words font-semibold">{phone}</p>
          <Button
            className="size-6 p-0 hover:bg-gray-100"
            size="sm"
            title={copied ? "Copied!" : "Copy phone number"}
            variant="ghost"
            onClick={onCopyPhone}
          >
            <Copy
              className={`size-3 ${copied ? "text-green-600" : "text-muted-foreground"}`}
            />
          </Button>
        </div>
      </div>
    </div>
  )
}

function FarmInfoSection({
  farmName,
  farmLocation,
}: {
  farmName: string
  farmLocation: string
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <Building2 className="mt-1 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">Farm Name</p>
          <p className="break-words font-semibold">{farmName}</p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">Location</p>
          <p className="break-words font-semibold">{farmLocation}</p>
        </div>
      </div>
    </div>
  )
}

export function SellerInfoCard({ sellerInfo }: SellerInfoCardProps) {
  const [copied, setCopied] = useState(false)

  const formatLevel = (level: string) => {
    switch (level) {
      case "NEW_SELLER":
        return "New Seller"
      case "LEVEL_1":
        return "Level 1"
      case "LEVEL_2":
        return "Level 2"
      case "TOP_RATED":
        return "Top Rated"
      case "ACE":
        return "Ace"
      default:
        return level.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
    }
  }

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

  const getLevelColor = (level: string) => {
    switch (level) {
      case "NEW_SELLER":
        return "bg-gray-100 text-gray-800"
      case "LEVEL_1":
        return "bg-blue-100 text-blue-800"
      case "LEVEL_2":
        return "bg-green-100 text-green-800"
      case "TOP_RATED":
        return "bg-purple-100 text-purple-800"
      case "ACE":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card className="w-full border-l-4 border-l-orange-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-orange-50 to-amber-50 pb-3">
        <CardTitle className="flex items-center gap-2 text-lg text-orange-900">
          <User className="size-5" />
          Seller Information
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Seller Name and Level - Always full width */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-lg font-semibold text-white">
            {sellerInfo.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <h3 className="text-lg font-semibold">{sellerInfo.name}</h3>
            <Badge
              className={`${getLevelColor(sellerInfo.level)} border-0`}
              variant="secondary"
            >
              <Award className="mr-1 size-3" />
              {formatLevel(sellerInfo.level)}
            </Badge>
          </div>
        </div>

        {/* Main Content - Responsive Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Column - Farm Information */}
          <FarmInfoSection
            farmLocation={sellerInfo.farmLocation}
            farmName={sellerInfo.farmName}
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
