/* eslint-disable @typescript-eslint/no-explicit-any */
import type { $Enums } from "@prisma/client"

type Json = Record<string, any>

export interface MockFarmData {
  id: string
  name: string
  type: $Enums.FarmType
  subType: string | null
  location: Json | null
  province: string
  district: string
  tehsil: string
  capacityMode: $Enums.CapacityMode
  capacityUnit: $Enums.QuantityUnit
  availableSellingCapacity: number
  availableDailyCapacity: number
  totalDailyCapacity: number | null
  totalOrders: number
  farmStatus: $Enums.FarmStatus
  createdAt: string
  updatedAt: string
  // Analytics data
  averageOrderValue: number
  averageRating: number
  totalRevenue: number
  lastOrderDate: string | null
  ordersThisMonth: number
  capacityUtilization: number
  // Owner information
  owner: {
    id: string
    name: string | null
    email: string | null
    sellerLevel: $Enums.SellerLevel
  }
  // Recent orders
  recentOrders: Array<{
    id: string
    status: $Enums.OrderStatus
    totalAmount: number | null
    deliveryDate: string
    buyer: {
      name: string | null
    }
  }>
}

export const mockFarms: MockFarmData[] = [
  {
    id: "farm-1",
    name: "Green Valley Poultry Farm",
    type: "CHICKEN",
    subType: "Broiler",
    location: {
      fullAddress: "123 Farm Road, Agriculture Zone, Lahore",
      coordinates: { lat: 31.5204, lng: 74.3587 },
    },
    province: "PUNJAB",
    district: "Lahore",
    tehsil: "Lahore",
    capacityMode: "ONE_TIME",
    capacityUnit: "KG",
    availableSellingCapacity: 2500,
    availableDailyCapacity: 0,
    totalDailyCapacity: null,
    totalOrders: 45,
    farmStatus: "ACTIVE",
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-20T14:22:00Z",
    averageOrderValue: 15000,
    averageRating: 4.7,
    totalRevenue: 675000,
    lastOrderDate: "2024-01-18T09:15:00Z",
    ordersThisMonth: 12,
    capacityUtilization: 85,
    owner: {
      id: "user-123",
      name: "Ahmed Ali",
      email: "ahmed@example.com",
      sellerLevel: "LEVEL_2",
    },
    recentOrders: [
      {
        id: "order-1",
        status: "ORDER_DELIVERED",
        totalAmount: 18000,
        deliveryDate: "2024-01-18T10:00:00Z",
        buyer: { name: "Muhammad Hassan" },
      },
      {
        id: "order-2",
        status: "ORDER_CONFIRMED",
        totalAmount: 12000,
        deliveryDate: "2024-01-20T14:00:00Z",
        buyer: { name: "Fatima Khan" },
      },
      {
        id: "order-3",
        status: "ORDER_DISPATCHED",
        totalAmount: 15000,
        deliveryDate: "2024-01-22T08:00:00Z",
        buyer: { name: "Ali Ahmed" },
      },
      {
        id: "order-4",
        status: "ORDER_PENDING",
        totalAmount: 20000,
        deliveryDate: "2024-01-25T10:00:00Z",
        buyer: { name: "Sara Khan" },
      },
      {
        id: "order-5",
        status: "ORDER_DELIVERED",
        totalAmount: 14000,
        deliveryDate: "2024-01-16T12:00:00Z",
        buyer: { name: "Hassan Ali" },
      },
    ],
  },
  {
    id: "farm-2",
    name: "Sunrise Dairy Farm",
    type: "MILK",
    subType: "Holstein",
    location: {
      fullAddress: "456 Dairy Lane, Milk Production Area, Karachi",
      coordinates: { lat: 24.8607, lng: 67.0011 },
    },
    province: "SINDH",
    district: "Karachi",
    tehsil: "Karachi",
    capacityMode: "PER_DAY",
    capacityUnit: "LITER",
    availableSellingCapacity: 0,
    availableDailyCapacity: 1200,
    totalDailyCapacity: 1500,
    totalOrders: 32,
    farmStatus: "ACTIVE",
    createdAt: "2024-01-10T08:15:00Z",
    updatedAt: "2024-01-22T16:45:00Z",
    averageOrderValue: 8500,
    averageRating: 4.5,
    totalRevenue: 272000,
    lastOrderDate: "2024-01-21T07:30:00Z",
    ordersThisMonth: 8,
    capacityUtilization: 80,
    owner: {
      id: "user-456",
      name: "Fatima Sheikh",
      email: "fatima@example.com",
      sellerLevel: "LEVEL_1",
    },
    recentOrders: [
      {
        id: "order-6",
        status: "ORDER_DELIVERED",
        totalAmount: 8500,
        deliveryDate: "2024-01-21T07:30:00Z",
        buyer: { name: "Milk Distributors Ltd" },
      },
      {
        id: "order-7",
        status: "ORDER_CONFIRMED",
        totalAmount: 12000,
        deliveryDate: "2024-01-23T09:00:00Z",
        buyer: { name: "Fresh Dairy Co" },
      },
    ],
  },
  {
    id: "farm-3",
    name: "Golden Egg Farm",
    type: "EGG",
    subType: "Free Range",
    location: {
      fullAddress: "789 Poultry Street, Egg Production Zone, Islamabad",
      coordinates: { lat: 33.6844, lng: 73.0479 },
    },
    province: "PUNJAB",
    district: "Islamabad",
    tehsil: "Islamabad",
    capacityMode: "PER_DAY",
    capacityUnit: "DOZEN",
    availableSellingCapacity: 0,
    availableDailyCapacity: 800,
    totalDailyCapacity: 1000,
    totalOrders: 28,
    farmStatus: "ACTIVE",
    createdAt: "2024-01-05T12:00:00Z",
    updatedAt: "2024-01-19T11:20:00Z",
    averageOrderValue: 4500,
    averageRating: 4.8,
    totalRevenue: 126000,
    lastOrderDate: "2024-01-19T14:15:00Z",
    ordersThisMonth: 6,
    capacityUtilization: 80,
    owner: {
      id: "user-789",
      name: "Hassan Raza",
      email: "hassan@example.com",
      sellerLevel: "NEW_SELLER",
    },
    recentOrders: [
      {
        id: "order-8",
        status: "ORDER_DELIVERED",
        totalAmount: 4500,
        deliveryDate: "2024-01-19T14:15:00Z",
        buyer: { name: "Egg Wholesalers" },
      },
      {
        id: "order-9",
        status: "ORDER_PENDING",
        totalAmount: 6000,
        deliveryDate: "2024-01-24T10:00:00Z",
        buyer: { name: "Fresh Eggs Co" },
      },
    ],
  },
]

export function getMockFarmById(farmId: string): MockFarmData | null {
  return mockFarms.find((farm) => farm.id === farmId) || null
}

export function getAllMockFarms(): MockFarmData[] {
  return mockFarms
}
