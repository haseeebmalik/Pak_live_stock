import {
  nameSchema,
  onboardingSchema,
  phoneSchema,
  preferredLocaleSchema,
  profileSchema,
  referralPaymentDetailsSchema,
} from "@package/validations"

import { userService } from "./service/user.service"
import { createTRPCRouter, protectedProcedure } from "../../trpc"

export const userRouter = createTRPCRouter({
  updateUserOnboarding: protectedProcedure
    // THIS IS COMMENTED: onboardingSchema now supports single-step (name + role), lookupKey optional
    .input(onboardingSchema)
    .mutation(({ input, ctx }) => {
      return userService.updateUserOnboarding({
        input,
        session: ctx.session.user,
      })
    }),
  getMe: protectedProcedure.query(({ ctx }) => {
    return userService.getUserMe(ctx.session.user)
  }),
  changeName: protectedProcedure
    .input(nameSchema)
    .mutation(({ ctx, input }) => {
      return userService.changeName({ input, session: ctx.session.user })
    }),
  changePhone: protectedProcedure
    .input(phoneSchema)
    .mutation(({ ctx, input }) => {
      return userService.changePhone({ input, session: ctx.session.user })
    }),
  updateProfile: protectedProcedure
    .input(profileSchema)
    .mutation(({ ctx, input }) => {
      return userService.updateProfile({ input, session: ctx.session.user })
    }),
  updateReferralPaymentDetails: protectedProcedure
    .input(referralPaymentDetailsSchema)
    .mutation(({ ctx, input }) => {
      return userService.updateReferralPaymentDetails({
        input,
        session: ctx.session.user,
      })
    }),
  setPreferredLocale: protectedProcedure
    .input(preferredLocaleSchema)
    .mutation(({ ctx, input }) => {
      return userService.setPreferredLocale({
        input,
        session: ctx.session.user,
      })
    }),
  deleteMe: protectedProcedure.mutation(({ ctx }) => {
    return userService.deleteUserById(ctx.session.user)
  }),
})
