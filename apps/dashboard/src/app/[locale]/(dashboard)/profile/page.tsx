import { Typography } from "@package/ui/typography"

import type { Metadata } from "next"

import { UpdateProfile } from "./_components/UpdateProfile/UpdateProfile"
// import { DeleteMyAccount } from "./_components/DeleteMyAccount/DeleteMyAccount"

export const metadata: Metadata = {
  title: "Profile",
  description: "Profile page for the authenticated user.",
}

export default function ProfilePage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-6">
      <div className="mb-8">
        <Typography className="mb-2" variant="h1">
          Profile
        </Typography>
        <Typography className="text-muted-foreground" variant="body">
          Manage your account settings and personal information.
        </Typography>
      </div>

      <div className="space-y-6">
        <UpdateProfile />
        {/* <DeleteMyAccount /> */}
      </div>
    </div>
  )
}
