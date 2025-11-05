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
    handler()
    return () => window.removeEventListener("resize", handler)
  }, [])

  const { status, containerRef, execute, reset } = useTurnstile({
    onToken,
    onExpire,
  })

  useEffect(() => {
    onStatusChange?.(status)
  }, [status, onStatusChange])

  if (executeRef) executeRef.current = execute
  if (resetRef) resetRef.current = reset

  return (
    <div
      className={cn(
        "flex w-full flex-col items-stretch",
        "relative", // ensures fixed space reservation
        className
      )}
      style={{
        minHeight: size === "normal" ? "75px" : "60px", // reserve height to avoid layout shift
      }}
    >
      <div
        ref={containerRef}
        className={cn(
          "flex items-center justify-center w-full transition-all",
          "max-w-full",
          "absolute top-0 left-0 right-0", // render widget absolutely to avoid pushing siblings
          size === "normal" ? "h-[75px]" : "h-[60px]",
          { "opacity-50 pointer-events-none": status === "error" }
        )}
      />

      {status === "error" && (
        <div className="mt-[78px] text-center text-xs text-destructive">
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
