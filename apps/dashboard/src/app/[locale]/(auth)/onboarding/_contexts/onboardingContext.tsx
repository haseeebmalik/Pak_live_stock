"use client"

import type { Dispatch } from "react"
import { createContext, useContext, useReducer } from "react"

import { useSession } from "next-auth/react"

import type {
  OnboardingActions,
  OnboardingState,
} from "../_reducers/onboardingReducer"

import {
  initialOnboardingState,
  onboardingReducer,
} from "../_reducers/onboardingReducer"

type OnboardingContextProviderProps = {
  children: React.ReactNode
}

type OnboardingContext = {
  onboardingState: OnboardingState
  dispatchOnboarding: Dispatch<OnboardingActions>
}

const OnboardingContext = createContext<OnboardingContext | null>(null)

export function OnboardingContextProvider({
  children,
}: OnboardingContextProviderProps) {
  const { data: session } = useSession()

  // Pre-populate name from session if available
  const initialState = {
    ...initialOnboardingState,
    name: session?.user.name || "",
  }

  const [onboardingState, dispatchOnboarding] = useReducer(
    onboardingReducer,
    initialState
  )

  return (
    <OnboardingContext.Provider value={{ onboardingState, dispatchOnboarding }}>
      {children}
    </OnboardingContext.Provider>
  )
}

export function useOnboardingContext() {
  const onboardingContext = useContext(OnboardingContext)

  if (!onboardingContext) {
    throw new Error(
      "useOnboardingContext should be used within a OnboardingContextProvider"
    )
  }

  return onboardingContext
}
