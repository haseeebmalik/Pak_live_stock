import { TRPCError } from "@trpc/server"
import { z } from "zod"

import { createTRPCRouter, publicProcedure } from "../../trpc"
import { transportService } from "./service/transport.service"

export const transportRouter = createTRPCRouter({
  // Verify transport code and get order details (public endpoint)
  // Handles both initial verification and subsequent data retrieval
  verifyCode: publicProcedure
    .input(
      z.object({
        code: z.string().min(6).max(6),
        deviceFingerprint: z.string().min(1, "Device fingerprint is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await transportService.verifyCode({
          code: input.code,
          deviceFingerprint: input.deviceFingerprint,
        })
      } catch (error) {
        // Convert repository errors to TRPC errors for better error handling
        if (error instanceof Error) {
          if (error.message.includes("Invalid code")) {
            throw new TRPCError({
              message: error.message,
              code: "NOT_FOUND",
            })
          }
          if (
            error.message.includes("expired") ||
            error.message.includes("already been verified") ||
            error.message.includes("Device fingerprint is required")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
        }
        // Re-throw TRPC errors as-is
        if (error instanceof TRPCError) {
          throw error
        }
        // Unknown errors
        throw new TRPCError({
          message: "Failed to verify code. Please try again.",
          code: "INTERNAL_SERVER_ERROR",
          cause: error,
        })
      }
    }),

  // Mark buyer's driver as arrived at farm (public endpoint, after verification)
  // For buyer-offered transport (hasOwnVehicle = true)
  markBuyerDriverArrivedAtFarm: publicProcedure
    .input(
      z.object({
        code: z.string().min(6).max(6),
        deviceFingerprint: z.string().min(1, "Device fingerprint is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await transportService.markBuyerDriverArrivedAtFarm({
          code: input.code,
          deviceFingerprint: input.deviceFingerprint,
        })
      } catch (error) {
        // Convert repository errors to TRPC errors for better error handling
        if (error instanceof Error) {
          // Device fingerprint mismatch - specific error
          if (
            error.message.includes("different device") ||
            error.message.includes("originally verified")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "FOROFFERDEN",
            })
          }
          // Invalid or unverified code
          if (
            error.message.includes("Invalid") ||
            error.message.includes("unverified") ||
            error.message.includes("not verified") ||
            error.message.includes("not been verified")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "NOT_FOUND",
            })
          }
          // Missing device fingerprint
          if (error.message.includes("Device fingerprint is required")) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
          // Invalid order status
          if (error.message.includes("Cannot mark as arrived")) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
        }
        // Re-throw TRPC errors as-is
        if (error instanceof TRPCError) {
          throw error
        }
        // Unknown errors
        throw new TRPCError({
          message: "Failed to mark buyer as arrived. Please try again.",
          code: "INTERNAL_SERVER_ERROR",
          cause: error,
        })
      }
    }),

  // Mark seller's driver as arrived at buyer location (public endpoint, after verification)
  // For seller-offered transport (hasOwnVehicle = false)
  markSellerDriverArrivedAtBuyer: publicProcedure
    .input(
      z.object({
        code: z.string().min(6).max(6),
        deviceFingerprint: z.string().min(1, "Device fingerprint is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await transportService.markSellerDriverArrivedAtBuyer({
          code: input.code,
          deviceFingerprint: input.deviceFingerprint,
        })
      } catch (error) {
        // Convert repository errors to TRPC errors for better error handling
        if (error instanceof Error) {
          // Device fingerprint mismatch - specific error
          if (
            error.message.includes("different device") ||
            error.message.includes("originally verified")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "FOROFFERDEN",
            })
          }
          // Invalid or unverified code
          if (
            error.message.includes("Invalid") ||
            error.message.includes("unverified") ||
            error.message.includes("not verified") ||
            error.message.includes("not been verified")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "NOT_FOUND",
            })
          }
          // Missing device fingerprint
          if (error.message.includes("Device fingerprint is required")) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
          // Invalid order status or transport type
          if (error.message.includes("Cannot mark as arrived")) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
          // Farm not found
          if (error.message.includes("Farm not found")) {
            throw new TRPCError({
              message: error.message,
              code: "NOT_FOUND",
            })
          }
        }
        // Re-throw TRPC errors as-is
        if (error instanceof TRPCError) {
          throw error
        }
        // Unknown errors
        throw new TRPCError({
          message:
            "Failed to mark driver as arrived at buyer location. Please try again.",
          code: "INTERNAL_SERVER_ERROR",
          cause: error,
        })
      }
    }),

  // Mark order as delivered by seller's driver (public endpoint, after verification)
  // For seller-offered transport (hasOwnVehicle = false) with third-party driver
  markOrderDeliveredBySellerDriver: publicProcedure
    .input(
      z.object({
        code: z.string().min(6).max(6),
        deviceFingerprint: z.string().min(1, "Device fingerprint is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await transportService.markOrderDeliveredBySellerDriver({
          code: input.code,
          deviceFingerprint: input.deviceFingerprint,
        })
      } catch (error) {
        // Convert repository errors to TRPC errors for better error handling
        if (error instanceof Error) {
          // Device fingerprint mismatch - specific error
          if (
            error.message.includes("different device") ||
            error.message.includes("originally verified")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "FOROFFERDEN",
            })
          }
          // Invalid or unverified code
          if (
            error.message.includes("Invalid") ||
            error.message.includes("unverified") ||
            error.message.includes("not verified") ||
            error.message.includes("not been verified")
          ) {
            throw new TRPCError({
              message: error.message,
              code: "NOT_FOUND",
            })
          }
          // Missing device fingerprint
          if (error.message.includes("Device fingerprint is required")) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
          // Invalid order status or transport type
          if (error.message.includes("Cannot mark as delivered")) {
            throw new TRPCError({
              message: error.message,
              code: "BAD_REQUEST",
            })
          }
          // Farm not found
          if (error.message.includes("Farm not found")) {
            throw new TRPCError({
              message: error.message,
              code: "NOT_FOUND",
            })
          }
        }
        // Re-throw TRPC errors as-is
        if (error instanceof TRPCError) {
          throw error
        }
        // Unknown errors
        throw new TRPCError({
          message: "Failed to mark order as delivered. Please try again.",
          code: "INTERNAL_SERVER_ERROR",
          cause: error,
        })
      }
    }),
})
