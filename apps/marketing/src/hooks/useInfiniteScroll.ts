import { useCallback, useEffect, useRef, useState } from "react"

interface UseInfiniteScrollOptions {
  hasNextPage: boolean
  isLoading: boolean
  onLoadMore: () => void
  threshold?: number
  rootMargin?: string
  // Only trigger after user has interacted (scroll/touch). Defaults to true
  requireUserInteraction?: boolean
  // CSS selector for an element that, if visible, pauses auto load (e.g., footer)
  pauseWhenVisibleSelector?: string
}

interface UseInfiniteScrollReturn {
  loadMoreRef: React.RefObject<HTMLDivElement>
  isIntersecting: boolean
}

export function useInfiniteScroll({
  hasNextPage,
  isLoading,
  onLoadMore,
  threshold = 0.1,
  rootMargin = "100px",
  requireUserInteraction = true,
  pauseWhenVisibleSelector,
}: UseInfiniteScrollOptions): UseInfiniteScrollReturn {
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [userInteracted, setUserInteracted] = useState(!requireUserInteraction)
  const [isGuardVisible, setIsGuardVisible] = useState(false)

  // Track if user has interacted (scroll/touch)
  useEffect(() => {
    if (!requireUserInteraction) return
    const markInteracted = () => setUserInteracted(true)
    window.addEventListener("scroll", markInteracted, { passive: true })
    window.addEventListener("touchstart", markInteracted, { passive: true })
    window.addEventListener("wheel", markInteracted, { passive: true })
    return () => {
      window.removeEventListener("scroll", markInteracted)
      window.removeEventListener("touchstart", markInteracted)
      window.removeEventListener("wheel", markInteracted)
    }
  }, [requireUserInteraction])

  // Observe guard element (e.g., footer) to pause auto load when visible
  useEffect(() => {
    if (!pauseWhenVisibleSelector) return
    const el = document.querySelector(pauseWhenVisibleSelector)
    if (!el) return
    const guardObserver = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        setIsGuardVisible(!!entry.isIntersecting)
      },
      { rootMargin: "0px", threshold: 0.01 }
    )
    guardObserver.observe(el)
    return () => guardObserver.disconnect()
  }, [pauseWhenVisibleSelector])

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries
      const isVisible = entry.isIntersecting

      setIsIntersecting(isVisible)

      if (
        isVisible &&
        hasNextPage &&
        !isLoading &&
        userInteracted &&
        !isGuardVisible
      ) {
        onLoadMore()
      }
    },
    [hasNextPage, isLoading, onLoadMore, userInteracted, isGuardVisible]
  )

  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersection, {
      threshold,
      rootMargin,
    })

    const currentRef = loadMoreRef.current
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [handleIntersection, threshold, rootMargin])

  return { loadMoreRef, isIntersecting }
}
