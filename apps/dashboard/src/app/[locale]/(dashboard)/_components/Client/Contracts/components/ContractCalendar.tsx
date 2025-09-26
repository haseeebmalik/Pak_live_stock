"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react"

type CalendarOrder = {
  id: string
  status: string
  deliveryDate: string
  timeSlot: string
  // true when this order has an open/active report
  isReported?: boolean
}

export type ContractCalendarProps = {
  orders: CalendarOrder[]
  onOpenOrder: (orderId: string) => void
}

export function ContractCalendar({
  orders,
  onOpenOrder,
}: ContractCalendarProps) {
  const statusToContainerClass: Record<string, string> = {
    ORDER_SCHEDULED: "bg-yellow-50 border-yellow-200 hover:bg-yellow-100",
    ORDER_CONFIRMED: "bg-purple-50 border-purple-200 hover:bg-purple-100",
    ORDER_DISPATCHED: "bg-blue-50 border-blue-200 hover:bg-blue-100",
    ORDER_ARRIVED: "bg-indigo-50 border-indigo-200 hover:bg-indigo-100",
    ORDER_DELIVERED: "bg-green-50 border-green-200 hover:bg-green-100",
    ORDER_CANCELLED: "bg-red-50 border-red-200 hover:bg-red-100",
    default: "bg-gray-50 border-gray-200 hover:bg-gray-100",
  }

  const statusToBadgeClass: Record<string, string> = {
    ORDER_SCHEDULED: "bg-yellow-100 text-yellow-800",
    ORDER_CONFIRMED: "bg-purple-100 text-purple-800",
    ORDER_DISPATCHED: "bg-blue-100 text-blue-800",
    ORDER_ARRIVED: "bg-indigo-100 text-indigo-800",
    ORDER_DELIVERED: "bg-green-100 text-green-800",
    ORDER_CANCELLED: "bg-red-100 text-red-800",
    default: "bg-gray-100 text-gray-800",
  }
  const parseIsoToLocalDate = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number)
    return new Date(y, m - 1, d)
  }
  const formatYmd = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, "0")
    const d = String(date.getDate()).padStart(2, "0")
    return `${y}-${m}-${d}`
  }

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarOrder[]>()
    orders.forEach((o) => {
      const list = map.get(o.deliveryDate) ?? []
      list.push(o)
      map.set(o.deliveryDate, list)
    })
    return map
  }, [orders])

  const initialBase = useMemo(() => {
    const dates = orders.map((o) => parseIsoToLocalDate(o.deliveryDate))
    return dates.length > 0
      ? dates.sort((a, b) => a.getTime() - b.getTime())[0]
      : new Date()
  }, [orders])
  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(initialBase.getFullYear(), initialBase.getMonth(), 1)
  )
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const renderCompactCalendar = (anchor: Date) => {
    const year = anchor.getFullYear()
    const month = anchor.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const lastOfMonth = new Date(year, month + 1, 0)
    const startWeekday = firstOfMonth.getDay()
    const daysInMonth = lastOfMonth.getDate()

    const cells: Array<{ day?: number; dateKey?: string }> = []
    for (let i = 0; i < startWeekday; i++) cells.push({})
    for (let d = 1; d <= daysInMonth; d++) {
      const key = formatYmd(new Date(year, month, d))
      cells.push({ day: d, dateKey: key })
    }
    while (cells.length % 7 !== 0) cells.push({})

    return (
      <div className="space-y-1">
        <div className="grid grid-cols-7 gap-px bg-gray-100 text-center text-xs font-medium text-gray-600">
          {weekdayLabels.map((w) => (
            <div key={w} className="border-b border-gray-200 bg-white py-1">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-gray-100">
          {cells.map((c, idx) => {
            const ordersForDate = c.dateKey ? (byDate.get(c.dateKey) ?? []) : []
            const hasOrders = ordersForDate.length > 0
            const hasReported = ordersForDate.some((o) => o.isReported)
            const isToday = c.dateKey === formatYmd(new Date())
            const isSelected = c.dateKey === formatYmd(selectedDate)
            let dayColorClass = "text-gray-700"
            if (isToday) dayColorClass = "text-blue-600"
            else if (isSelected) dayColorClass = "text-blue-800"

            return (
              <div
                key={idx}
                className={`
                  aspect-square min-h-8 border-b
                  border-r border-gray-200 bg-white sm:min-h-10
                  ${c.day ? "" : "bg-gray-50"}
                  ${isToday ? "border-blue-300 bg-blue-50" : ""}
                  ${isSelected ? "border-blue-400 bg-blue-100 ring-2 ring-blue-200" : ""}
                  relative flex items-center justify-center
                `}
              >
                {c.day && (
                  <button
                    className="flex size-full items-center justify-center hover:bg-gray-50 focus:outline-none"
                    type="button"
                    onClick={() =>
                      c.dateKey &&
                      setSelectedDate(parseIsoToLocalDate(c.dateKey))
                    }
                  >
                    <div
                      className={`
                      text-xs font-medium ${dayColorClass}
                    `}
                    >
                      {c.day}
                    </div>
                    {hasOrders && (
                      <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2">
                        <div className="size-1 rounded-full bg-blue-500" />
                      </div>
                    )}
                    {hasReported && (
                      <div className="absolute right-0.5 top-0.5">
                        <div className="size-1.5 rounded-full bg-red-500" />
                      </div>
                    )}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderDayDetail = (date: Date) => {
    const dateKey = formatYmd(date)
    const ordersForDate = byDate.get(dateKey) ?? []
    const isToday = dateKey === formatYmd(new Date())

    return (
      <div className="space-y-4">
        <div
          className={`
          rounded-lg border p-4
          ${isToday ? "border-blue-200 bg-blue-50" : "border-gray-200 bg-white"}
       `}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold text-gray-900">
                {new Intl.DateTimeFormat(undefined, {
                  timeZone: "UTC",
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }).format(
                  new Date(
                    Date.UTC(
                      date.getFullYear(),
                      date.getMonth(),
                      date.getDate()
                    )
                  )
                )}
              </div>
              <div className="text-sm text-gray-500">
                {ordersForDate.length} order
                {ordersForDate.length !== 1 ? "s" : ""} scheduled
              </div>
            </div>
            {isToday && (
              <Badge className="bg-blue-100 text-blue-800">Today</Badge>
            )}
          </div>
        </div>

        {ordersForDate.length > 0 ? (
          <div className="space-y-3">
            {ordersForDate.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`
                  rounded-lg border p-4 text-left transition-colors
                  ${statusToContainerClass[o.status] ?? statusToContainerClass.default}
                `}
                onClick={() => onOpenOrder(o.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-1 font-semibold text-gray-900">
                      {o.isReported && (
                        <AlertTriangle className="size-3 text-red-600" />
                      )}
                      <span>{o.id}</span>
                    </div>
                    <div className="mb-2 text-sm text-gray-600">
                      {o.timeSlot}
                    </div>
                    <Badge
                      className={`
                        text-xs ${statusToBadgeClass[o.status] ?? statusToBadgeClass.default}
                      `}
                    >
                      {o.status.replace("ORDER_", "")}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500">{o.deliveryDate}</div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <div className="mb-2 text-lg text-gray-500">
              No orders scheduled
            </div>
            <div className="text-sm text-gray-400">
              Select another date to view orders
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderMonthView = (anchor: Date) => {
    const year = anchor.getFullYear()
    const month = anchor.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const lastOfMonth = new Date(year, month + 1, 0)
    const startWeekday = firstOfMonth.getDay()
    const daysInMonth = lastOfMonth.getDate()

    const cells: Array<{ day?: number; dateKey?: string }> = []
    for (let i = 0; i < startWeekday; i++) cells.push({})
    for (let d = 1; d <= daysInMonth; d++) {
      const key = formatYmd(new Date(year, month, d))
      cells.push({ day: d, dateKey: key })
    }
    while (cells.length % 7 !== 0) cells.push({})

    return (
      <div className="space-y-1">
        <div className="grid grid-cols-7 gap-px bg-gray-100 text-center text-xs font-medium text-gray-600">
          {weekdayLabels.map((w) => (
            <div key={w} className="border-b border-gray-200 bg-white py-2">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-gray-100">
          {cells.map((c, idx) => {
            const ordersForDate = c.dateKey ? (byDate.get(c.dateKey) ?? []) : []
            const hasOrders = ordersForDate.length > 0
            const hasReported = ordersForDate.some((o) => o.isReported)
            const isToday = c.dateKey === formatYmd(new Date())

            return (
              <div
                key={idx}
                className={`
                  min-h-16 border-b border-r border-gray-200
                  bg-white sm:min-h-20 md:min-h-24 lg:min-h-28
                  ${c.day ? "" : "bg-gray-50"}
                  ${isToday ? "border-blue-300 bg-blue-50" : ""}
                  relative flex flex-col
                `}
              >
                {c.day && (
                  <div
                    className={`
                    shrink-0 p-1 text-right text-sm font-medium
                    ${isToday ? "text-blue-600" : "text-gray-700"}
                  `}
                  >
                    {c.day}
                  </div>
                )}
                {hasReported && (
                  <div className="absolute right-1 top-1">
                    <AlertTriangle className="size-3 text-red-600" />
                  </div>
                )}
                {c.dateKey && hasOrders && (
                  <div className="flex-1 space-y-1 overflow-hidden p-1">
                    {ordersForDate.slice(0, 3).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className={`
                          w-full rounded p-1 text-left text-xs transition-colors
                          ${
                            {
                              ORDER_SCHEDULED:
                                "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
                              ORDER_CONFIRMED:
                                "bg-purple-100 text-purple-800 hover:bg-purple-200",
                              ORDER_DISPATCHED:
                                "bg-blue-100 text-blue-800 hover:bg-blue-200",
                              ORDER_ARRIVED:
                                "bg-indigo-100 text-indigo-800 hover:bg-indigo-200",
                              ORDER_DELIVERED:
                                "bg-green-100 text-green-800 hover:bg-green-200",
                              ORDER_CANCELLED:
                                "bg-red-100 text-red-800 hover:bg-red-200",
                            }[o.status] ??
                            "bg-gray-100 text-gray-800 hover:bg-gray-200"
                          }
                        `}
                        onClick={() => onOpenOrder(o.id)}
                      >
                        <div
                          className="flex items-center gap-1 truncate font-medium"
                          title={o.id}
                        >
                          {o.isReported && (
                            <AlertTriangle className="size-3 shrink-0 text-red-600" />
                          )}
                          <span className="truncate">{o.id}</span>
                        </div>
                        <div
                          className="truncate text-xs opacity-75"
                          title={o.timeSlot}
                        >
                          {o.timeSlot}
                        </div>
                      </button>
                    ))}
                    {ordersForDate.length > 3 && (
                      <div className="py-1 text-center text-xs text-gray-500">
                        +{ordersForDate.length - 3} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
        <div className="flex items-center gap-2">
          <Button
            className="flex items-center gap-1"
            size="sm"
            variant="outline"
            onClick={() =>
              setCurrentMonth(
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() - 1,
                  1
                )
              )
            }
          >
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </Button>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-900">
            {new Intl.DateTimeFormat(undefined, {
              timeZone: "UTC",
              month: "long",
              year: "numeric",
            }).format(
              new Date(
                Date.UTC(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
              )
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            className="flex items-center gap-1"
            size="sm"
            variant="outline"
            onClick={() =>
              setCurrentMonth(
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() + 1,
                  1
                )
              )
            }
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-4 md:hidden">
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {renderCompactCalendar(currentMonth)}
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          {renderDayDetail(selectedDate)}
        </div>
      </div>

      <div className="hidden md:block">
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {renderMonthView(currentMonth)}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border border-yellow-300 bg-yellow-100" />
          <span>Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border border-purple-300 bg-purple-100" />
          <span>Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border border-blue-300 bg-blue-100" />
          <span>Dispatched</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border border-indigo-300 bg-indigo-100" />
          <span>Arrived</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border border-green-300 bg-green-100" />
          <span>Delivered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border border-red-300 bg-red-100" />
          <span>Cancelled</span>
        </div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="size-4 text-red-600" />
          <span>Reported</span>
        </div>
      </div>
    </div>
  )
}
