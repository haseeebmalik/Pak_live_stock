"use client"

import { useEffect, useState } from "react"

import { cn } from "@package/utils"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { useTurnstile } from "@/hooks/useTurnstile"

export interface TurnstileWidgetProps {
  onToken: (token: string) => void
  onExpire?: () => void
  onStatusChange?: (status: TurnstileStatus) => void
  execute?: React.MutableRefObject<(() => void) | undefined>
  reset?: React.MutableRefObject<(() => void) | undefined>
  className?: string
}

export function TurnstileWidget({
  onToken,
  onExpire,
  onStatusChange,
  execute: executeRef,
  reset: resetRef,
  className,
}: TurnstileWidgetProps) {
  const [size, setSize] = useState<"normal" | "compact">("normal")

  useEffect(() => {
    const handler = () => {
      setSize(window.innerWidth < 410 ? "compact" : "normal")
    }
    window.addEventListener("resize", handler)
    handler() // Call once to set initial size
    return () => window.removeEventListener("resize", handler)
  }, [])

  const { status, containerRef, execute, reset } = useTurnstile({
    onToken,
    onExpire,
  })

  useEffect(() => {
    onStatusChange?.(status)
  }, [status, onStatusChange])

  // Expose execute and reset functions to parent component
  if (executeRef) executeRef.current = execute
  if (resetRef) resetRef.current = reset

  return (
    <div className={cn("flex w-full flex-col items-stretch", className)}>
      <div
        ref={containerRef}
        className={cn(
          "flex w-full items-center justify-center transition-all",
          "max-w-full", // Prevent overflow
          size === "normal" ? "min-h-[65px] py-3" : "min-h-[58px] py-2",
          { "opacity-50 pointer-events-none": status === "error" }
        )}
        style={{
          // Ensure the widget doesn't break out of its container
          maxWidth: "100%",
          width: "100%",
        }}
      />
      {status === "error" && (
        <div className="text-center text-xs text-destructive">
          Verification failed.{" "}
          <button
            className="font-semibold underline hover:text-destructive/80"
            type="button"
            onClick={reset}
          >
            Retry
          </button>
        </div>
      )}
    </div>
  )
}
