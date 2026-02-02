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
import { CircleUser, LogOut, MessageSquare, Shield, User } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { useTranslation } from "react-i18next"

import { Authorization } from "@/components/Misc/Authorization/Authorization"
import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"

export function UserMenu() {
  const { user, userQuery } = useAuth()
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("common")

  function capitalizeFirstLetter(string: string) {
    return string.charAt(0).toUpperCase() + string.slice(1)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="relative size-9 rounded-full border-2 border-transparent transition-all hover:border-primary/20"
          size="icon"
          variant="ghost"
        >
          {user?.image ? (
            <div className="relative size-full overflow-hidden rounded-full">
              <Image
                fill
                alt="avatar"
                className="object-cover"
                src={user.image}
              />
            </div>
          ) : (
            <CircleUser className="size-5 text-muted-foreground" />
          )}
          <span className="sr-only">Toggle user menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-64 rounded-lg border bg-background p-2 shadow-lg"
      >
        {/* User Info Section */}
        <DropdownMenuLabel className="flex flex-col gap-1 p-3">
          <div className="flex items-center gap-3">
            {user?.image ? (
              <div className="relative size-10 shrink-0 overflow-hidden rounded-full border-2 border-primary/10">
                <Image
                  fill
                  alt="avatar"
                  className="object-cover"
                  src={user.image}
                />
              </div>
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <CircleUser className="size-5 text-primary" />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <Typography
                className="truncate font-semibold text-foreground"
                variant="body"
              >
                {userQuery.isLoading
                  ? t("loading")
                  : `Hi ${capitalizeFirstLetter(user?.name || "")}`}
              </Typography>
              <Typography
                className="truncate text-xs text-muted-foreground"
                variant="body"
              >
                {userQuery.isLoading ? t("loading") : user?.email}
              </Typography>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-2" />

        {/* Menu Items */}
        <div className="space-y-0.5">
          <Authorization allowedRoles={["ADMIN"]}>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-accent focus:bg-accent"
              onClick={() => router.push(`/${locale}/admin`)}
            >
              <Shield className="size-4 text-muted-foreground" />
              <span>{t("admin")}</span>
            </DropdownMenuItem>
          </Authorization>
          <DropdownMenuItem
            className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-accent focus:bg-accent"
            onClick={() => router.push(`/${locale}/profile`)}
          >
            <User className="size-4 text-muted-foreground" />
            <span>{t("profile")}</span>
          </DropdownMenuItem>
          {/* <DropdownMenuItem
            className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-accent focus:bg-accent"
            onClick={() => router.push("/billing")}
          >
            <CreditCard className="size-4 text-muted-foreground" />
            <span>Billing</span>
          </DropdownMenuItem> */}
        </div>

        {process.env.NEXT_PUBLIC_CANNY_BOARD_TOKEN &&
          featureFlags.feedbackWidget && (
            <>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-accent focus:bg-accent"
                onClick={() => router.push(`/${locale}/feedback`)}
              >
                <MessageSquare className="size-4 text-muted-foreground" />
                <span>{t("giveFeedback")}</span>
              </DropdownMenuItem>
            </>
          )}

        <DropdownMenuSeparator className="my-2" />
        <DropdownMenuItem
          className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/10 focus:bg-destructive/10"
          onClick={() => signOut()}
        >
          <LogOut className="size-4" />
          <span>{t("signOut")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
