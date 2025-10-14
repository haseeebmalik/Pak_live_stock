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
    <section className="flex flex-col gap-4">
      <Typography className="mb-4" variant="h1">
        Profile
      </Typography>
      <UpdateProfile />
      {/* <DeleteMyAccount /> */}
    </section>
  )
}
