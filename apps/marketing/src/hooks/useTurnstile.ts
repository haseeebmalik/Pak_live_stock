import { useCallback, useEffect, useRef, useState } from "react"

import {
  isTurnstileEnabled,
  turnstileClientConfig,
} from "@/lib/turnstile.client"

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        options: {
          sitekey: string
          theme?: "auto" | "light" | "dark"
          size?: "normal" | "compact"
          callback?: (token: string) => void
          "expired-callback"?: () => void
          "error-callback"?: () => void
          execution?: "execute"
        }
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
      execute: (widgetId?: string) => void
    }
    onloadTurnstileCallback?: () => void
  }
}

let turnstilePromise: Promise<boolean> | null = null

export interface UseTurnstileOptions {
  onToken: (token: string) => void
  onExpire?: () => void
}

export type TurnstileStatus =
  | "idle"
  | "loading"
  | "ready"
  | "error"
  | "verifying"

export function useTurnstile({ onToken, onExpire }: UseTurnstileOptions) {
  const [status, setStatus] = useState<TurnstileStatus>("idle")
  const widgetIdRef = useRef<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const enabled = isTurnstileEnabled()

  // Use refs to hold the latest callbacks without causing re-renders
  const onTokenRef = useRef(onToken)
  const onExpireRef = useRef(onExpire)
  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])
  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  const loadScript = useCallback(() => {
    if (!enabled) return
    if (turnstilePromise) return

    turnstilePromise = new Promise((resolve, reject) => {
      if (window.turnstile) return resolve(true)
      window.onloadTurnstileCallback = () => {
        resolve(true)
        window.onloadTurnstileCallback = undefined
      }
      const script = document.createElement("script")
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onloadTurnstileCallback"
      script.async = true
      script.defer = true
      script.onerror = () => {
        reject(new Error("Failed to load Turnstile script"))
        window.onloadTurnstileCallback = undefined
      }
      document.head.appendChild(script)
    })
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    let isCancelled = false
    setStatus("loading")

    loadScript()

    turnstilePromise
      ?.then(() => {
        if (!isCancelled) setStatus("ready")
      })
      .catch(() => {
        if (!isCancelled) setStatus("error")
      })

    return () => {
      isCancelled = true
    }
  }, [enabled, loadScript])

  const renderWidget = useCallback(() => {
    if (!containerRef.current || !window.turnstile) return
    if (widgetIdRef.current) window.turnstile.remove(widgetIdRef.current)

    const widgetId = window.turnstile.render(containerRef.current, {
      sitekey: turnstileClientConfig.siteKey as string,
      theme: turnstileClientConfig.theme,
      execution: "execute",
      callback: (t) => {
        onTokenRef.current(t)
        setStatus("ready")
      },
      "expired-callback": () => {
        onExpireRef.current?.()
        setStatus("ready")
      },
      "error-callback": () => setStatus("error"),
    })
    widgetIdRef.current = widgetId
  }, [])

  useEffect(() => {
    if (status === "ready") renderWidget()
  }, [status, renderWidget])

  const execute = useCallback(() => {
    if (status !== "ready" || !widgetIdRef.current) return
    setStatus("verifying")
    window.turnstile?.execute(widgetIdRef.current)
  }, [status])

  const reset = useCallback(() => {
    if (status === "error") {
      setStatus("loading")
      turnstilePromise = null // Allow script to be reloaded if it failed
      loadScript()
    } else if (widgetIdRef.current) {
      window.turnstile?.reset(widgetIdRef.current)
      setStatus("ready")
    }
  }, [status, loadScript])

  return { status, containerRef, execute, reset }
}
