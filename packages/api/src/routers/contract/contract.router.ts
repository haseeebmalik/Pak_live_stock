import { verifyTurnstileToken } from "@package/auth"
import { contractSchema } from "@package/validations"

import { contractService } from "./service/contract.service"
import { createTRPCRouter, protectedProcedure } from "../../trpc"

export const contractRouter = createTRPCRouter({
  createContract: protectedProcedure
    .input(contractSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify Turnstile token if provided
      const turnstileToken = input["cf-turnstile-response"]
      if (turnstileToken) {
        const verification = await verifyTurnstileToken({
          token: turnstileToken,
        })
        if (!verification.success) {
          // Log Turnstile verification failure for debugging
          console.log("Turnstile verification failed in contract creation:", {
            errorCodes: verification["error-codes"],
            errorMessage: verification.errorMessage,
            skipped: verification.skipped,
            bypassed: verification.bypassed,
          })

          throw new Error(
            verification.errorMessage ||
              "Verification failed. Please try again."
          )
        }
      }

      return contractService.createContract({
        input,
        session: ctx.session.user,
      })
    }),
})
