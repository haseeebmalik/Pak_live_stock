/*eslint-disable import/order, sort-imports, no-nested-ternary, react/jsx-sort-props, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@package/utils"
import { useAuthorization } from "@/hooks/useAuthorization"
import type { $Enums } from "@package/db"
export type Announcement = {
  id: string
  message: string
  type?: "info" | "success" | "warning" | "error"
  link?: {
    href: string
    text: string
  }
  /**
   * Roles that should see this announcement
   * If not specified, announcement is shown to all roles
   * Valid roles: "CLIENT" (buyer), "SELLER", "ADMIN", "SUB_ADMIN", "CUSTOMER_SUPPORT_AGENT", "CUSTOMER_SUPPORT_MANAGER", "SUPER_ADMIN"
   */
  roles?: ReadonlyArray<$Enums.Role>
}

type AnnouncementBannerProps = {
  announcements: Announcement[]
  /**
   * Duration in milliseconds each announcement is displayed
   * @default 5000 (5 seconds)
   */
  duration?: number
  /**
   * Whether to show the close button
   * @default true
   */
  showCloseButton?: boolean
  /**
   * Callback when banner is closed
   */
  onClose?: () => void
  /**
   * Whether the banner is visible
   * @default true
   */
  visible?: boolean
}

export function AnnouncementBanner({
  announcements,
  duration = 5000,
  // showCloseButton = true,
  // onClose,
  visible = true,
}: AnnouncementBannerProps) {
  const { role } = useAuthorization()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const bannerRef = useRef<HTMLDivElement | null>(null)

  // Filter announcements by role and remove empty ones
  const validAnnouncements = announcements.filter((announcement) => {
    // Filter out empty messages
    if (!announcement.message?.trim()) {
      return false
    }

    // If no roles specified, show to all
    if (!announcement.roles || announcement.roles.length === 0) {
      return true
    }

    // Check if current user's role is in the allowed roles
    return role && announcement.roles.includes(role)
  })

  // Update document padding and CSS variable when banner visibility changes
  useEffect(() => {
    if (validAnnouncements.length && visible) {
      const updateHeight = () => {
        const bannerElement = bannerRef.current
        if (bannerElement) {
          const height = bannerElement.offsetHeight
          // Set CSS variable for header positioning
          document.documentElement.style.setProperty(
            "--announcement-banner-height",
            `${height}px`
          )
          // Update spacer element height
          const spacer = document.getElementById("announcement-banner-spacer")
          if (spacer) {
            spacer.style.height = `${height}px`
          }
        }
      }

      // Update immediately
      updateHeight()

      // Use ResizeObserver to handle dynamic height changes
      const bannerElement = bannerRef.current
      if (bannerElement && typeof ResizeObserver !== "undefined") {
        const resizeObserver = new ResizeObserver(() => {
          updateHeight()
        })
        resizeObserver.observe(bannerElement)

        // Also update after a frame to catch any initial layout
        requestAnimationFrame(updateHeight)

        return () => {
          resizeObserver.disconnect()
        }
      }
    } else {
      // Remove padding and CSS variable when banner is hidden
      document.documentElement.style.setProperty(
        "--announcement-banner-height",
        "0px"
      )
      const spacer = document.getElementById("announcement-banner-spacer")
      if (spacer) {
        spacer.style.height = "0px"
      }
    }

    return () => {
      // Cleanup: remove padding and CSS variable on unmount
      document.documentElement.style.setProperty(
        "--announcement-banner-height",
        "0px"
      )
      const spacer = document.getElementById("announcement-banner-spacer")
      if (spacer) {
        spacer.style.height = "0px"
      }
    }
  }, [validAnnouncements.length, visible])

  // Auto-rotate announcements
  useEffect(() => {
    if (validAnnouncements.length <= 1) return

    const interval = setInterval(() => {
      setIsTransitioning(true)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % validAnnouncements.length)
        setIsTransitioning(false)
      }, 300) // Transition duration
    }, duration)

    return () => clearInterval(interval)
  }, [validAnnouncements.length, duration])

  // Don't render if no valid announcements or not visible
  if (!validAnnouncements.length || !visible) {
    return null
  }

  const currentAnnouncement = validAnnouncements[currentIndex]

  const getBannerStyles = () => {
    const baseStyles =
      "w-full border-b bg-background/95 backdrop-blur-sm shadow-sm"
    const typeStyles = {
      info: "border-blue-200 bg-blue-50/95 text-blue-900",
      success: "border-green-200 bg-green-50/95 text-green-900",
      warning: "border-yellow-200 bg-yellow-50/95 text-yellow-900",
      error: "border-red-200 bg-red-50/95 text-red-900",
    }

    return cn(
      baseStyles,
      currentAnnouncement.type
        ? typeStyles[currentAnnouncement.type]
        : "border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10"
    )
  }

  return (
    <div
      id="announcement-banner"
      ref={bannerRef}
      className={cn(
        "fixed top-0 left-0 right-0 z-[60] w-full transition-all duration-300",
        visible
          ? "opacity-100"
          : "opacity-0 pointer-events-none h-0 overflow-hidden"
      )}
      style={{ margin: 0, padding: 0 }}
    >
      <div className={getBannerStyles()} style={{ minHeight: "48px" }}>
        <div className="container mx-auto flex items-center justify-center px-4 py-3 min-h-[48px]">
          <div
            className={cn(
              "text-center transition-opacity duration-300 w-full",
              isTransitioning ? "opacity-0" : "opacity-100"
            )}
          >
            <p className="text-sm font-medium leading-relaxed">
              {currentAnnouncement.message}
              {currentAnnouncement.link && (
                <a
                  href={currentAnnouncement.link.href}
                  className="ml-2 underline hover:no-underline"
                >
                  {currentAnnouncement.link.text}
                </a>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
