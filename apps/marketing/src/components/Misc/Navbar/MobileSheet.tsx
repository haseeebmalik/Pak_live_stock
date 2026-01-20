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
import { useTranslation } from "react-i18next"

import type { PageTree } from "fumadocs-core/server"

import { MobileLinks } from "./MobileLinks"

type MobileSheetProps = {
  docsPageTree: PageTree.Node[]
}

export function MobileSheet({ docsPageTree }: MobileSheetProps) {
  const [open, setOpen] = useState(false)
  const { t } = useTranslation("common")

  function handleCloseSheet() {
    if (open) {
      setOpen(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="shrink-0" size="icon" variant="outline">
          <Menu className="size-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        className="h-full overflow-y-auto"
        side="top"
        style={{
          top: "var(--announcement-banner-height, 0px)",
          height: "calc(100vh - var(--announcement-banner-height, 0px))",
        }}
      >
        <SheetTitle className="sr-only">{t("navbar.menu")}</SheetTitle>
        <header className="grid h-full gap-6 text-lg font-medium">
          <MobileLinks
            docsPageTree={docsPageTree}
            onLinkClick={handleCloseSheet}
          />
        </header>
      </SheetContent>
    </Sheet>
  )
}
