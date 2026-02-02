/*eslint-disable import/order*/
"use client"

import { useTranslation } from "react-i18next"

import { Typography } from "@package/ui/typography"

import { UpdateProfile } from "./UpdateProfile/UpdateProfile"

export function ProfilePageContent() {
  const { t } = useTranslation("profile")

  return (
    <div className="container mx-auto max-w-4xl px-4 py-6">
      <header className="mb-8 border-b pb-4">
        <div className="space-y-1.5">
          <Typography className="font-semibold" variant="h1">
            {t("title")}
          </Typography>
          <Typography className="text-muted-foreground" variant="body">
            {t("headerDescription")}
          </Typography>
        </div>
      </header>

      <div className="space-y-6">
        <UpdateProfile />
      </div>
    </div>
  )
}
