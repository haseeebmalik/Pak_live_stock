import { useCallback, useEffect, useRef, useState } from "react"

interface UseDebouncedFiltersProps {
  initialSearchQuery?: string
  initialFarmFilter?: string
  debounceDelay?: number
  onFiltersChange: (filters: {
    searchQuery: string
    farmFilter: string
  }) => void
}

export function useDebouncedFilters({
  initialSearchQuery = "",
  initialFarmFilter = "all",
  debounceDelay = 3000, // 3 seconds as requested
  onFiltersChange,
}: UseDebouncedFiltersProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery)
  const [farmFilter, setFarmFilter] = useState(initialFarmFilter)
  const [isDebouncing, setIsDebouncing] = useState(false)

  // Use refs to track timeouts
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const farmTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Clear timeouts on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
      if (farmTimeoutRef.current) clearTimeout(farmTimeoutRef.current)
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
      return
    }

    setIsDebouncing(true)
    searchTimeoutRef.current = setTimeout(() => {
      onFiltersChange({
        searchQuery,
        farmFilter: farmFilter === "all" ? "" : farmFilter,
      })
      setIsDebouncing(false)
    }, debounceDelay)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [
    searchQuery,
    farmFilter,
    debounceDelay,
    onFiltersChange,
    initialSearchQuery,
  ])

  // Debounced effect for farm filter
  useEffect(() => {
    // Clear existing timeout
    if (farmTimeoutRef.current) {
      clearTimeout(farmTimeoutRef.current)
    }

    // If farm filter is empty or same as initial, don't debounce
    if (
      farmFilter === initialFarmFilter ||
      farmFilter === "all" ||
      farmFilter === ""
    ) {
      setIsDebouncing(false)
      return
    }

    setIsDebouncing(true)
    farmTimeoutRef.current = setTimeout(() => {
      onFiltersChange({
        searchQuery,
        farmFilter: farmFilter === "all" ? "" : farmFilter,
      })
      setIsDebouncing(false)
    }, debounceDelay)

    return () => {
      if (farmTimeoutRef.current) {
        clearTimeout(farmTimeoutRef.current)
      }
    }
  }, [
    farmFilter,
    searchQuery,
    debounceDelay,
    onFiltersChange,
    initialFarmFilter,
  ])

  // Immediate update for non-debounced filters (like status, date)
  const updateFiltersImmediately = useCallback(
    (filters: { searchQuery?: string; farmFilter?: string }) => {
      // Clear any pending timeouts
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
      if (farmTimeoutRef.current) clearTimeout(farmTimeoutRef.current)

      setIsDebouncing(false)
      onFiltersChange({
        searchQuery: filters.searchQuery ?? searchQuery,
        farmFilter: filters.farmFilter ?? farmFilter,
      })
    },
    [searchQuery, farmFilter, onFiltersChange]
  )

  // Reset filters
  const resetFilters = useCallback(() => {
    // Clear any pending timeouts
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    if (farmTimeoutRef.current) clearTimeout(farmTimeoutRef.current)

    setSearchQuery(initialSearchQuery)
    setFarmFilter(initialFarmFilter)
    setIsDebouncing(false)
    onFiltersChange({
      searchQuery: initialSearchQuery,
      farmFilter: initialFarmFilter === "all" ? "" : initialFarmFilter,
    })
  }, [initialSearchQuery, initialFarmFilter, onFiltersChange])

  return {
    searchQuery,
    farmFilter,
    isDebouncing,
    setSearchQuery,
    setFarmFilter,
    updateFiltersImmediately,
    resetFilters,
  }
}
