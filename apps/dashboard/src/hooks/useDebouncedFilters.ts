import { useCallback, useEffect, useRef, useState } from "react"

interface UseDebouncedFiltersProps {
  initialSearchQuery?: string
  debounceDelay?: number
  onFiltersChange: (filters: { searchQuery: string }) => void
}

export function useDebouncedFilters({
  initialSearchQuery = "",
  debounceDelay = 3000, // 3 seconds as requested
  onFiltersChange,
}: UseDebouncedFiltersProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery)
  const [isDebouncing, setIsDebouncing] = useState(false)

  // Use ref to track timeout
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Store the callback in a ref to avoid including it in dependencies
  // This prevents infinite loops when the callback is not memoized
  const onFiltersChangeRef = useRef(onFiltersChange)

  // Update the ref when the callback changes
  useEffect(() => {
    onFiltersChangeRef.current = onFiltersChange
  }, [onFiltersChange])

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    }
  }, [])

  // Debounced effect for search query
  useEffect(() => {
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    // If search query is empty or same as initial, don't debounce
    if (searchQuery === initialSearchQuery || searchQuery === "") {
      setIsDebouncing(false)
      onFiltersChangeRef.current({
        searchQuery: "",
      })
      return
    }

    setIsDebouncing(true)
    searchTimeoutRef.current = setTimeout(() => {
      onFiltersChangeRef.current({
        searchQuery,
      })
      setIsDebouncing(false)
    }, debounceDelay)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchQuery, debounceDelay, initialSearchQuery])

  // Immediate update for non-debounced filters
  const updateFiltersImmediately = useCallback(
    (filters: { searchQuery?: string }) => {
      // Clear any pending timeouts
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)

      setIsDebouncing(false)
      onFiltersChangeRef.current({
        searchQuery: filters.searchQuery ?? searchQuery,
      })
    },
    [searchQuery]
  )

  // Reset filters
  const resetFilters = useCallback(() => {
    // Clear any pending timeouts
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)

    setSearchQuery(initialSearchQuery)
    setIsDebouncing(false)
    onFiltersChangeRef.current({
      searchQuery: initialSearchQuery,
    })
  }, [initialSearchQuery])

  return {
    searchQuery,
    isDebouncing,
    setSearchQuery,
    updateFiltersImmediately,
    resetFilters,
  }
}
