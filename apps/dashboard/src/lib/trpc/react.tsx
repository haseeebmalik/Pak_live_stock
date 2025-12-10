/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useState } from "react"

import { useToast } from "@package/ui/toast"
import { defaultLocale, featureFlags } from "@package/utils"
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import {
  httpBatchLink,
  loggerLink,
  unstable_httpBatchStreamLink,
} from "@trpc/client"
import { createTRPCReact } from "@trpc/react-query"
import superjson from "superjson"

import type { AppRouter } from "@package/api"

let clientQueryClientSingleton: QueryClient | undefined = undefined

export const api = createTRPCReact<AppRouter>()

export function TRPCReactProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast()

  const getQueryClient = () => {
    if (typeof window === "undefined") {
      // Server: always make a new query client
      return createQueryClient()
    } else {
      // Browser: use singleton pattern to keep the same query client
      return (clientQueryClientSingleton ??= createQueryClient())
    }
  }

  const handleUnauthorizedError = () => {
    // Store current URL for redirect after signin
    if (typeof window === "undefined") {
      return
    }

    // Get the EXACT current URL path - use window.location to get the real current path
    // This captures the full pathname + search params (query string)
    const currentPath = window.location.pathname
    const currentSearch = window.location.search
    const fullPath = currentPath + currentSearch

    // Only store if not already on signin/signup page and path is valid
    if (
      fullPath &&
      !fullPath.includes("/signin") &&
      !fullPath.includes("/signup") &&
      fullPath !== "/"
    ) {
      try {
        const cookieValue = encodeURIComponent(fullPath)
        document.cookie = `redirectAfterSignin=${cookieValue}; path=/; max-age=600; SameSite=Lax`
      } catch (error) {
        //console.error("[UNAUTHORIZED] Failed to store redirect path:", error)
      }
    }

    // Get locale from pathname or use default
    const locale = currentPath.split("/")[1] || defaultLocale

    // Show user-friendly message
    if (featureFlags.toast) {
      toast({
        variant: "destructive",
        title: "Session Expired",
        description: "Your session has expired. Redirecting to sign in...",
        duration: 3000,
      })
    }

    // Redirect to signin after short delay to show the message
    setTimeout(() => {
      window.location.href = `/${locale}/signin`
    }, 2000)
  }

  const createQueryClient = () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          // With SSR, we usually want to set some default staleTime
          // above 0 to avoid refetching immediately on the client
          staleTime: Infinity,
          retry: 2,
        },
      },
      queryCache: new QueryCache({
        onError: (error) => {
          // Check if error is UNAUTHORIZED (session expired)
          const errorAny = error as {
            data?: { code?: string; httpStatus?: number }
            code?: string
            shape?: { data?: { code?: string } }
            cause?: { code?: string; data?: { code?: string } }
          }

          const errorCode =
            errorAny?.data?.code ||
            errorAny?.code ||
            errorAny?.shape?.data?.code ||
            errorAny?.cause?.code ||
            errorAny?.cause?.data?.code ||
            (error.message?.includes("UNAUTHORIZED")
              ? "UNAUTHORIZED"
              : undefined)

          if (errorCode === "UNAUTHORIZED") {
            handleUnauthorizedError()
            return
          }

          // Handle other errors normally
          featureFlags.toast &&
            toast({
              variant: "destructive",
              title: "Oops, something went wrong!",
              description: error.message,
            })
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => {
          // Check if error is UNAUTHORIZED (session expired)
          const errorAny = error as {
            data?: { code?: string; httpStatus?: number }
            code?: string
            shape?: { data?: { code?: string } }
            cause?: { code?: string; data?: { code?: string } }
          }

          const errorCode =
            errorAny?.data?.code ||
            errorAny?.code ||
            errorAny?.shape?.data?.code ||
            errorAny?.cause?.code ||
            errorAny?.cause?.data?.code ||
            (error.message?.includes("UNAUTHORIZED")
              ? "UNAUTHORIZED"
              : undefined)

          if (errorCode === "UNAUTHORIZED") {
            handleUnauthorizedError()
            return
          }

          // Handle other errors normally
          featureFlags.toast &&
            toast({
              variant: "destructive",
              title: "Oops, something went wrong!",
              description: error.message,
            })
        },
      }),
    })

  const queryClient = getQueryClient()

  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        loggerLink({
          enabled: (op) =>
            process.env.NEXT_PUBLIC_APP_ENV === "development" ||
            (op.direction === "down" && op.result instanceof Error),
        }),
        httpBatchLink({
          transformer: superjson,
          url: "/api/trpc",
        }),
        unstable_httpBatchStreamLink({
          transformer: superjson,
          url: getBaseUrl() + "/api/trpc",
          headers() {
            const headers = new Headers()
            headers.set("x-trpc-source", "nextjs-react")
            return headers
          },
        }),
      ],
    })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <api.Provider client={trpcClient} queryClient={queryClient}>
        {children}
      </api.Provider>
    </QueryClientProvider>
  )
}

const getBaseUrl = () => {
  if (typeof window !== "undefined") return window.location.origin
  if (
    process.env.NEXT_PUBLIC_APP_URL &&
    process.env.NEXT_PUBLIC_APP_ENV === "production"
  )
    return process.env.NEXT_PUBLIC_APP_URL
  return "http://localhost:3000"
}
