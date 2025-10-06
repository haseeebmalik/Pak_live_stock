import { ReportStatus } from "@package/db"
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  FileX,
  HelpCircle,
  type LucideIcon,
  Timer,
  XCircle,
} from "lucide-react"

// Report Status Configuration
export const REPORT_STATUS_CONFIG: Record<
  ReportStatus,
  {
    badgeClass: string
    textColor: string
    backgroundColor: string
    displayText: string
    priority: number // Lower number = higher priority for sorting
    icon: LucideIcon
    description: string
  }
> = {
  [ReportStatus.OPEN]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Open",
    priority: 1,
    icon: AlertTriangle,
    description: "Report submitted, waiting for review",
  },
  [ReportStatus.ACKNOWLEDGED]: {
    badgeClass: "bg-blue-100 text-blue-800",
    textColor: "text-blue-600",
    backgroundColor: "bg-blue-50",
    displayText: "Acknowledged",
    priority: 2,
    icon: Eye,
    description: "Report acknowledged by support team",
  },
  [ReportStatus.UNDER_REVIEW]: {
    badgeClass: "bg-yellow-100 text-yellow-800",
    textColor: "text-yellow-600",
    backgroundColor: "bg-yellow-50",
    displayText: "Under Review",
    priority: 3,
    icon: HelpCircle,
    description: "Report is being investigated",
  },
  [ReportStatus.PENDING_INFO]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Pending Info",
    priority: 4,
    icon: Clock,
    description: "Waiting for additional information",
  },
  [ReportStatus.ESCALATED]: {
    badgeClass: "bg-purple-100 text-purple-800",
    textColor: "text-purple-600",
    backgroundColor: "bg-purple-50",
    displayText: "Escalated",
    priority: 5,
    icon: AlertTriangle,
    description: "Report escalated to higher level",
  },
  [ReportStatus.RESOLVED]: {
    badgeClass: "bg-green-100 text-green-800",
    textColor: "text-green-600",
    backgroundColor: "bg-green-50",
    displayText: "Resolved",
    priority: 6,
    icon: CheckCircle,
    description: "Report resolved successfully",
  },
  [ReportStatus.CLOSED]: {
    badgeClass: "bg-gray-100 text-gray-800",
    textColor: "text-gray-600",
    backgroundColor: "bg-gray-50",
    displayText: "Closed",
    priority: 7,
    icon: FileX,
    description: "Report closed",
  },
  [ReportStatus.REJECTED]: {
    badgeClass: "bg-red-100 text-red-800",
    textColor: "text-red-600",
    backgroundColor: "bg-red-50",
    displayText: "Rejected",
    priority: 8,
    icon: XCircle,
    description: "Report rejected as invalid",
  },
  [ReportStatus.REOPENED]: {
    badgeClass: "bg-orange-100 text-orange-800",
    textColor: "text-orange-600",
    backgroundColor: "bg-orange-50",
    displayText: "Reopened",
    priority: 9,
    icon: AlertTriangle,
    description: "Previously closed report reopened",
  },
  [ReportStatus.ON_HOLD]: {
    badgeClass: "bg-yellow-100 text-yellow-800",
    textColor: "text-yellow-600",
    backgroundColor: "bg-yellow-50",
    displayText: "On Hold",
    priority: 10,
    icon: Timer,
    description: "Report temporarily on hold",
  },
}

// Utility functions
export function getReportStatusConfig(status: ReportStatus) {
  return REPORT_STATUS_CONFIG[status]
}

// Enhanced status text functions
export function getReportStatusText(status: ReportStatus): string {
  return getReportStatusConfig(status).displayText
}

// Badge class functions
export function getReportBadgeClass(status: ReportStatus): string {
  return getReportStatusConfig(status).badgeClass
}

// Icon functions
export function getReportStatusIcon(status: ReportStatus): LucideIcon {
  return getReportStatusConfig(status).icon
}

// Description functions
export function getReportStatusDescription(status: ReportStatus): string {
  return getReportStatusConfig(status).description
}

// Filter options for status dropdowns
export const REPORT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: ReportStatus.OPEN, label: "Open" },
  { value: ReportStatus.ACKNOWLEDGED, label: "Acknowledged" },
  { value: ReportStatus.UNDER_REVIEW, label: "Under Review" },
  { value: ReportStatus.PENDING_INFO, label: "Pending Info" },
  { value: ReportStatus.ESCALATED, label: "Escalated" },
  { value: ReportStatus.RESOLVED, label: "Resolved" },
  { value: ReportStatus.CLOSED, label: "Closed" },
  { value: ReportStatus.REJECTED, label: "Rejected" },
  { value: ReportStatus.REOPENED, label: "Reopened" },
  { value: ReportStatus.ON_HOLD, label: "On Hold" },
]
