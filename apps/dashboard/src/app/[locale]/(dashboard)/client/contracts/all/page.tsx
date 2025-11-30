"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Separator } from "@package/ui/separator"
import { ArrowLeft, Calendar, Filter } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

import {
  CONTRACT_STATUS_FILTER_OPTIONS,
  filterOutExpiredContracts,
} from "@/lib/buyerStatusAndDateUtils"
import { getAllContracts } from "@/lib/mock/contracts"
import { MOCK_ANCHOR_DATE } from "@/lib/mock/time"

import { ContractListItem } from "../../../_components/Client/Contracts/components/ContractListItem"

type ContractFromMock = ReturnType<typeof getAllContracts>[number]
type Contract = ContractFromMock & { createdAt: string; expiresAtIso?: string }

// Build from centralized mock and synthesize createdAt deterministically
const allContracts: Contract[] = filterOutExpiredContracts(
  getAllContracts().map((c, i) => ({
    ...c,
    createdAt: new Date(
      MOCK_ANCHOR_DATE.getTime() - (i % 20) * 24 * 60 * 60 * 1000
    )
      .toISOString()
      .split("T")[0],
  }))
)

export default function AllContractsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState<string>("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isClient, setIsClient] = useState(false)
  const contractsPerPage = 10

  // Fix hydration by ensuring client-side rendering
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Initialize status filter from URL (e.g., ?status=CONTRACT_PENDING)
  useEffect(() => {
    const initial = searchParams.get("status")
    if (initial && initial.length > 0) {
      setStatusFilter(initial)
    }
  }, [searchParams])

  // Helper function to create consistent dates (prevents hydration issues)
  const createConsistentDate = (dateString: string) => {
    // Parse date string consistently regardless of timezone
    const [year, month, day] = dateString.split("-").map(Number)
    return new Date(year, month - 1, day) // month is 0-indexed
  }

  // Filter contracts
  const filteredContracts = allContracts.filter((contract) => {
    const matchesStatus =
      statusFilter === "all" || contract.status === statusFilter
    const matchesSearch =
      searchQuery === "" ||
      contract.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contract.productType.toLowerCase().includes(searchQuery.toLowerCase())

    // Date filtering - only run on client side to prevent hydration issues
    let matchesDate = true
    if (
      isClient &&
      dateFilter === "custom" &&
      (startDate.length > 0 || endDate.length > 0)
    ) {
      const contractDate = createConsistentDate(contract.createdAt)
      if (startDate.length > 0) {
        const start = createConsistentDate(startDate)
        matchesDate = contractDate >= start
      }
      if (endDate.length > 0) {
        const end = createConsistentDate(endDate)
        end.setHours(23, 59, 59, 999) // Include the entire end date
        matchesDate = contractDate <= end
      }
    } else if (dateFilter !== "all") {
      const today = new Date()
      switch (dateFilter) {
        case "today": {
          const todayStr = today.toISOString().split("T")[0]
          matchesDate = contract.createdAt === todayStr
          break
        }
        case "week": {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
          const weekAgoStr = weekAgo.toISOString().split("T")[0]
          matchesDate = contract.createdAt >= weekAgoStr
          break
        }
        case "month": {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
          const monthAgoStr = monthAgo.toISOString().split("T")[0]
          matchesDate = contract.createdAt >= monthAgoStr
          break
        }
        case "last3months": {
          const threeMonthsAgo = new Date(
            today.getTime() - 90 * 24 * 60 * 60 * 1000
          )
          const threeMonthsAgoStr = threeMonthsAgo.toISOString().split("T")[0]
          matchesDate = contract.createdAt >= threeMonthsAgoStr
          break
        }
      }
    }

    return matchesStatus && matchesSearch && matchesDate
  })

  // Pagination
  const totalPages = Math.ceil(filteredContracts.length / contractsPerPage)
  const startIndex = (currentPage - 1) * contractsPerPage
  const currentContracts = filteredContracts.slice(
    startIndex,
    startIndex + contractsPerPage
  )

  // Show loading state during hydration
  if (!isClient) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <div className="flex items-center gap-4">
          <Button disabled variant="outline">
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">All Contracts</h1>
            {/* <p className="text-muted-foreground">
              Manage and track all your contracts
            </p> */}
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-96 animate-pulse rounded-lg bg-gray-100" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="space-y-4">
        {/* Back Button - Full width on mobile, auto width on desktop */}
        <Button
          className="w-full sm:w-auto"
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">All Contracts</h1>
          {/* <p className="text-muted-foreground">
            Manage and track all your contracts
          </p> */}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="size-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Status Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Input
              className="max-w-sm"
              placeholder="Search by contract ID or product type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {CONTRACT_STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Date Range:</span>
            </div>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last 30 Days</SelectItem>
                <SelectItem value="last3months">Last 3 Months</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>

            {dateFilter === "custom" && (
              <div className="flex gap-2">
                <Input
                  className="w-40"
                  placeholder="Start Date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  className="w-40"
                  placeholder="End Date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {currentContracts.length} of {filteredContracts.length}{" "}
              contracts
            </div>
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contracts List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>All Contracts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentContracts.map((contract) => (
              <ContractListItem
                key={contract.id}
                deliveryFrequency={contract.deliveryFrequency}
                expiresAt={contract.expiresAt}
                expiresAtIso={contract.expiresAtIso}
                id={contract.id}
                nextDelivery={contract.nextDelivery}
                offersCount={contract.offersCount}
                ordersGenerated={contract.ordersGenerated}
                period={contract.period}
                pricePerUnit={contract.pricePerUnit}
                productType={contract.productType}
                quantity={contract.quantity}
                status={contract.status}
                timeSlot={contract.timeSlot}
                totalContractValue={contract.totalContractValue}
                {...(() => {
                  const endDateIso = (() => {
                    const m = (contract.period || "").match(
                      /^(\d{4}-\d{2}-\d{2})\s*→\s*(\d{4}-\d{2}-\d{2})$/
                    )
                    if (!m) return undefined
                    const end = m[2]
                    return new Date(`${end}T23:59:59.999Z`).toISOString()
                  })()
                  return { endDateIso }
                })()}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1}-
                {Math.min(
                  startIndex + contractsPerPage,
                  filteredContracts.length
                )}{" "}
                of {filteredContracts.length} contracts
              </div>
              <div className="flex gap-2">
                <Button
                  disabled={currentPage === 1}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                >
                  Previous
                </Button>
                <Button
                  disabled={currentPage === totalPages}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
