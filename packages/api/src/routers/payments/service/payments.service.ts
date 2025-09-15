import { featureFlags, PaymentProviderType } from "@package/utils"

import type {
  CreateBillingPortalSessionArgs,
  CreateCheckoutsessionArgs,
  GiveFreeTrialArgs,
  UpgradeSubscriptionPlanArgs,
} from "./payments.service.types"
import type { IPaymentService } from "../adapters/IPaymentService.types"

import { lemonSqueezyService } from "../adapters/lemonSqueezy/service/lemonSqueezy.service"
import { stripeService } from "../adapters/stripe/service/stripe.service"

class PaymentsService {
  private paymentProvider

  constructor(paymentProvider: IPaymentService) {
    this.paymentProvider = paymentProvider
  }

  public async createCheckoutSession(args: CreateCheckoutsessionArgs) {
    const { session, input } = args
    if (!session.id) {
      throw new Error("Missing session id")
    }
    const userId = session.id as string
    return this.paymentProvider.createCheckoutSession({
      lookupKey: input.lookupKey,
      userId,
    })
  }

  public async createBillingPortalSession(
    args: CreateBillingPortalSessionArgs
  ) {
    if (!args.session.id) {
      throw new Error("Missing session id")
    }
    const userId = args.session.id as string
    return this.paymentProvider.createBillingPortalSession({
      userId,
    })
  }

  public async upgradeSubscriptionPlan(args: UpgradeSubscriptionPlanArgs) {
    if (!args.session.id) {
      throw new Error("Missing session id")
    }
    const userId = args.session.id as string
    return this.paymentProvider.upgradeSubscriptionPlan({
      lookupKey: args.input.lookupKey,
      userId,
    })
  }

  public async giveFreeTrial(args: GiveFreeTrialArgs) {
    if (!args.session.id) {
      throw new Error("Missing session id")
    }
    if (!args.input.lookupKey) {
      throw new Error("Missing lookup key")
    }
    const userId = args.session.id as string
    const lookupKey = args.input.lookupKey as string
    return this.paymentProvider.giveFreeTrial({
      lookupKey,
      userId,
    })
  }
}

function getPaymentProvider(type: PaymentProviderType) {
  switch (type) {
    case PaymentProviderType.Stripe:
      return stripeService
    case PaymentProviderType.LemonSqueezy:
      return lemonSqueezyService
  }
}

export const paymentsService = new PaymentsService(
  getPaymentProvider(featureFlags.payments)
)
