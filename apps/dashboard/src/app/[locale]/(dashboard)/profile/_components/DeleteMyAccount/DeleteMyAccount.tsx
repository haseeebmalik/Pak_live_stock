"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@package/ui/card"

import { DeleteMyAccountDialog } from "../DeleteMyAccountDialog/DeleteMyAccountDialog"

export function DeleteMyAccount() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <section>
      <Card>
        <CardHeader>
          <CardTitle>Delete Account</CardTitle>
          <CardDescription>
            Permanently delete your account, and all associated data. This
            action cannot be undone - please proceed with caution.
          </CardDescription>
        </CardHeader>
        <CardFooter className="border-t px-6 py-4">
          <Button variant="destructive" onClick={() => setIsDialogOpen(true)}>
            Delete Account
          </Button>
        </CardFooter>
      </Card>

      <DeleteMyAccountDialog
        isDialogOpen={isDialogOpen}
        setIsDialogOpen={setIsDialogOpen}
      />
    </section>
  )
}
