import { TRPCError } from "@trpc/server"
import { z } from "zod"

import { createTRPCRouter, publicProcedure } from "../../trpc"
import { buyerRepository } from "../buyer/repository/buyer.repository"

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
        return await buyerRepository.verifyTransportCode(
          input.code,
          input.deviceFingerprint
        )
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

  // Mark buyer as arrived at farm (public endpoint, after verification)
  markBuyerArrivedAtFarm: publicProcedure
    .input(
      z.object({
        code: z.string().min(6).max(6),
        deviceFingerprint: z.string().min(1, "Device fingerprint is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await buyerRepository.markBuyerArrivedAtFarm(
          input.code,
          input.deviceFingerprint
        )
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
              code: "FORBIDDEN",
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
})
