"use client"

import { Button } from "@package/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@package/ui/dropdown-menu"
import { Typography } from "@package/ui/typography"
import { featureFlags } from "@package/utils"
import { CircleUser } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

import { Authorization } from "@/components/Misc/Authorization/Authorization"
import { useAuth } from "@/hooks/useAuth"

export function UserMenu() {
  const { user, userQuery } = useAuth()
  const router = useRouter()

  function capitalizeFirstLetter(string: string) {
    return string.charAt(0).toUpperCase() + string.slice(1)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="rounded-full" size="icon" variant="secondary">
          {user?.image ? (
            <Image
              alt={"avatar"}
              className="rounded-full"
              height={20}
              src={user.image}
              width={20}
            />
          ) : (
            <CircleUser className="size-5" />
          )}
          <span className="sr-only">Toggle user menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="flex flex-col">
          <Typography className="text-muted-foreground" variant="body">
            {userQuery.isLoading
              ? "Loading..."
              : capitalizeFirstLetter(user?.name || "")}
          </Typography>
          <Typography className="text-muted-foreground" variant="body">
            {userQuery.isLoading ? "Loading..." : user?.email}
          </Typography>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <Authorization allowedRoles={["ADMIN"]}>
          <DropdownMenuItem onClick={() => router.push("/admin")}>
            Admin
          </DropdownMenuItem>
        </Authorization>
        <DropdownMenuItem onClick={() => router.push("/profile")}>
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/billing")}>
          Billing
        </DropdownMenuItem>
        {process.env.NEXT_PUBLIC_CANNY_BOARD_TOKEN &&
          featureFlags.feedbackWidget && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/feedback")}>
                Give feedback
              </DropdownMenuItem>
            </>
          )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
