/* eslint-disable import/order, react/jsx-sort-props, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-explicit-any */
"use client"

import { Bell } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@package/ui/button"
import { Card } from "@package/ui/card"
import { usePushNotifications } from "@/hooks/usePushNotifications"
import { useAuthorization } from "@/hooks/useAuthorization"

/**
 * User-friendly push notification banner
 * Shows a prominent, easy-to-understand banner at the top of the dashboard
 * with role-specific messaging
 */
export function PushNotificationBanner() {
  const { t } = useTranslation("common")
  const { isSupported, permission, isSubscribed, isLoading, error, subscribe } =
    usePushNotifications()

  const { role } = useAuthorization()

  // Get role-specific notification description (translated)
  const getNotificationDescription = () => {
    const isBuyer = role === "CLIENT"
    const isSeller = role === "SELLER" || role === "ADMIN"

    if (isBuyer) {
      return t("banners.pushNotification.descriptionBuyer")
    }

    if (isSeller) {
      return t("banners.pushNotification.descriptionSeller")
    }

    return t("banners.pushNotification.descriptionAll")
  }

  const notificationDescription = getNotificationDescription()

  // Don't show if:
  // - Still loading (wait for subscription check to complete)
  // - Not supported (and finished checking)
  // - Already subscribed on THIS device (isSubscribed is true - checked from local service worker)
  // - Permission is granted (user already allowed - either via banner or browser settings)
  //   When permission is granted, auto-subscribe will handle subscription creation
  // - Permission is denied/ignored (browser won't allow re-requesting once denied)
  //
  // Note: Each device subscribes independently. The banner shows/hides based on THIS device's
  // subscription status, not other devices. User can subscribe on multiple devices.
  //
  // If permission is granted (via banner click OR manual browser settings), banner disappears
  // and auto-subscribe will create subscription if it doesn't exist in DB.
  //
  // If permission is denied/ignored (from OS settings or browser), we don't show the banner
  // because the browser won't allow re-requesting permission programmatically.
  // User must enable notifications manually in browser/OS settings.
  if (
    isLoading ||
    (!isSupported && !isLoading) ||
    isSubscribed || // This device is subscribed (checked from local service worker)
    permission === "granted" || // Permission granted - auto-subscribe will handle it
    permission === "denied" // Permission denied - browser won't allow re-requesting
  ) {
    return null
  }

  const handleEnable = async () => {
    try {
      await subscribe()
    } catch (err) {
      // Error is handled by the hook
      // console.error("Failed to enable notifications:", err)
    }
  }

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10 shadow-lg">
      <div className="relative p-4">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Bell className="size-6 text-primary" />
          </div>

          <div className="flex-1 space-y-3">
            <h3 className="text-lg font-semibold text-foreground">
              {t("banners.pushNotification.title")}
            </h3>

            <p className="text-sm text-muted-foreground">
              {notificationDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                onClick={handleEnable}
                disabled={isLoading}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                size="sm"
              >
                {isLoading ? (
                  <>{t("banners.pushNotification.loading")}</>
                ) : (
                  <>
                    <Bell className="mr-2 size-4" />
                    {t("banners.pushNotification.enableButton")}
                  </>
                )}
              </Button>
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        </div>
      </div>
    </Card>
  )
}
