import { Container } from "@package/ui/container"

/**
 * Loading skeleton for auth pages. Used when dynamically loading
 * auth content with ssr: false to avoid hydration mismatches from client-side i18n.
 */
export function AuthPageSkeleton() {
  return (
    <Container className="flex flex-col items-center justify-center px-6 min-h-dynamic-screen sm:px-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="h-8 w-3/4 animate-pulse rounded bg-muted mx-auto" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
      </div>
    </Container>
  )
}
