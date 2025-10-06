"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"

interface CreateFarmFormProps {
  onBack: () => void
  onSuccess?: (farmId: string) => void
}

export function CreateFarmForm({
  onBack,
  onSuccess,
}: CreateFarmFormProps): JSX.Element {
  const [loading] = useState(false)

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create New Farm</CardTitle>
          <CardDescription>
            Create a new farm to start selling your products
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p>Create farm form will be implemented here</p>
            <div className="flex justify-between border-t pt-4">
              <Button variant="outline" onClick={onBack}>
                Back
              </Button>
              <Button
                disabled={loading}
                onClick={() => onSuccess?.("FARM-123")}
              >
                Create Farm
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
