"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { ArrowLeft } from "lucide-react"

interface Farm {
  id: string
  name: string
  location: string
  // Add other farm properties as needed
}

interface FarmDetailsViewProps {
  farm: Farm
  onBack: () => void
  onEdit?: (farmId: string) => void
}

export function FarmDetailsView({
  farm,
  onBack,
  onEdit,
}: FarmDetailsViewProps): JSX.Element {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button size="sm" variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2 size-4" />
            Back to Farms
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Farm Details</h1>
            <p className="text-gray-600">View farm information and analytics</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Farm Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">{farm.name}</h3>
            <p className="text-gray-600">Location: {farm.location}</p>
          </div>
          {onEdit && (
            <Button variant="outline" onClick={() => onEdit(farm.id)}>
              Edit Farm
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
