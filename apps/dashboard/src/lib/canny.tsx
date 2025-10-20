/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable prefer-rest-params */
/* eslint-disable no-nested-ternary */
// @ts-nocheck
/* eslint-disable max-params */
"use client"

import { useEffect, useState } from "react"

import { Spinner } from "@package/ui/spinner"
import { cn } from "@package/utils"
import { useTheme } from "next-themes"

export function CannyFeedback({ ssoToken }: { ssoToken: string }) {
  const { resolvedTheme } = useTheme()
  const [loadingCanny, setLoadingCanny] = useState(true)

  useEffect(() => {
    setLoadingCanny(true)
    ;(function (w, d, i, s) {
      function l() {
        if (!d.getElementById(i)) {
          const f = d.getElementsByTagName(s)[0],
            e = d.createElement(s)
          ;((e.type = "text/javascript"),
            (e.async = !0),
            (e.src = "https://canny.io/sdk.js"),
            f.parentNode.insertBefore(e, f))
        }
      }
      if ("function" != typeof w.Canny) {
        const c = function () {
          c.q.push(arguments)
        }
        ;((c.q = []),
          (w.Canny = c),
          "complete" === d.readyState
            ? l()
            : w.attachEvent
              ? w.attachEvent("onload", l)
              : w.addEventListener("load", l, !1))
      }
    })(window, document, "canny-jssdk", "script")

    if (resolvedTheme !== "system") {
      Canny("render", {
        boardToken: process.env.NEXT_PUBLIC_CANNY_BOARD_TOKEN,
        theme: resolvedTheme === "dark" ? "dark" : "light", // options: light [default], dark, auto
        onLoadCallback: () => setLoadingCanny(false),
        ssoToken,
      })
    }
  }, [resolvedTheme, ssoToken])

  return (
    <>
      {loadingCanny && <Spinner className="mx-auto size-14" />}
      <div
        key={resolvedTheme}
        data-canny
        className={cn({ hidden: loadingCanny })}
      />
    </>
  )
}
