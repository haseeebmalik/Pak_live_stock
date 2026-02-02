"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@package/ui/sheet"
import { Menu } from "lucide-react"

import { DashboardLinks } from "./DashboardLinks"

export function DashboardMobileSidebar() {
  const [open, setOpen] = useState(false)

  function handleCloseSidebar() {
    if (open) {
      setOpen(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="shrink-0 lg:hidden" size="icon" variant="outline">
          <Menu className="size-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        className="flex flex-col"
        side="left"
        style={{
          top: "var(--announcement-banner-height, 0px)",
          height: "calc(100vh - var(--announcement-banner-height, 0px))",
        }}
      >
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        <DashboardLinks onLinkClick={handleCloseSidebar} />
      </SheetContent>
    </Sheet>
  )
}
