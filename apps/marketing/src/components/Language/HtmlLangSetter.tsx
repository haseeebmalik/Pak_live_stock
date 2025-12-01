"use client"

import { useEffect } from "react"

import { getCurrentLocale } from "@/lib/locale"

export function HtmlLangSetter() {
  useEffect(() => {
    const locale = getCurrentLocale()
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", locale)
    }
  }, [])

  return null
}
