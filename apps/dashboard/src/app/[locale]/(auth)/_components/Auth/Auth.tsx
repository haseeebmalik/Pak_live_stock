"use client"

// import { type FormEvent } from "react"
import { useRef, useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
// import { Input } from "@package/ui/input"
// import { Label } from "@package/ui/label"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
import Link from "next/link"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

import { EmailPasswordForm } from "./EmailPasswordForm"
import { EmailSignupForm } from "./EmailSignupForm"
import { useSignIn } from "../../_hooks/useSignIn"

function ProviderButtons({
  isSignUp,
  loading,
  acceptTerms,
  onProviderLogin,
  turnstileStatus,
  executeTurnstile,
  setPendingAction,
}: {
  isSignUp: boolean
  loading: boolean
  acceptTerms: boolean
  onProviderLogin: (
    provider: "google" /* | "github" */,
    turnstileToken?: string
  ) => Promise<void>
  turnstileStatus: TurnstileStatus
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  setPendingAction: (action: (token: string) => Promise<void>) => void
}) {
  const enabled = isTurnstileEnabled()

  const isVerifying = turnstileStatus === "verifying"
  const isWidgetLoading =
    enabled && (turnstileStatus === "loading" || turnstileStatus === "idle")
  const isWidgetInError = enabled && turnstileStatus === "error"
  const isButtonDisabled =
    loading ||
    isVerifying ||
    isWidgetLoading ||
    isWidgetInError ||
    (isSignUp && !acceptTerms)

  const handleGoogleClick = () => {
    if (enabled) {
      // Use same pattern as forms: set pending action, then execute Turnstile
      setPendingAction(async (token: string) => {
        await onProviderLogin("google", token)
      })
      executeTurnstile.current?.()
    } else {
      void onProviderLogin("google")
    }
  }

  return (
    <>
      <section className="flex items-center gap-4">
        <hr className="flex-1 border-foregroundGrey" />
        <p className="text-center text-foregroundGrey">or</p>
        <hr className="flex-1 border-foregroundGrey" />
      </section>
      <Button
        className="w-full"
        disabled={isButtonDisabled}
        isLoading={loading || isVerifying}
        variant="outline"
        onClick={handleGoogleClick}
      >
        <svg className="mr-2 size-4" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        {isSignUp ? "Sign up" : "Continue"} with Google
      </Button>
      {/* <Button
        className="w-full"
        disabled={loading}
        isLoading={loading}
        variant="outline"
        onClick={() => void onProviderLogin("github")}
      >
        {isSignUp ? "Sign up" : "Sign in"} with Github
      </Button> */}
    </>
  )
}

// function MagicLinkForm({
//   isSignUp,
//   email,
//   setEmail,
//   error,
//   loading,
//   onSubmit,
// }: {
//   isSignUp: boolean
//   email: string
//   setEmail: (email: string) => void
//   error: string
//   loading: boolean
//   onSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>
// }) {
//   return (
//     <form className="space-y-4 px-1" onSubmit={onSubmit}>
//       <p className="mb-2 text-sm text-muted-foreground">
//         We&apos;ll email you a magic link for password-free sign{" "}
//         {isSignUp ? "up" : "in"}.
//       </p>
//       <div className="grid gap-2">
//         <Label htmlFor="email-magic">Email</Label>
//         <Input
//           required
//           disabled={loading}
//           id="email-magic"
//           placeholder="m@example.com"
//           type="email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />
//       </div>
//       {error && <p className="text-sm text-destructive">{error}</p>}
//       <Button
//         className="w-full bg-orange-600 text-white hover:bg-orange-700"
//         disabled={loading}
//         isLoading={loading}
//         type="submit"
//       >
//         Send Magic Link
//       </Button>
//     </form>
//   )
// }

type AuthProps = {
  isSignUp?: boolean
}

export function Auth({ isSignUp = false }: AuthProps) {
  // Lift acceptTerms state to Auth component so it can be shared with ProviderButtons
  const [acceptTerms, setAcceptTerms] = useState(false)

  // Shared Turnstile state - single widget for entire auth form
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()

  const {
    email,
    setEmail,
    error,
    showModal,
    setshowModal,
    // handleLoginWithEmail,
    handleEmailPasswordSignIn,
    handleEmailPasswordSignUp,
    handleLoginWithProvider,
    loading,
  } = useSignIn({ isSignUp, acceptTerms })

  // Track what action is waiting for Turnstile token
  const pendingActionRef = useRef<((token: string) => Promise<void>) | null>(
    null
  )

  // Handle Turnstile token - execute pending action if any
  const handleTurnstileToken = async (token: string) => {
    // Execute pending action (form submit or OAuth) with the token
    if (pendingActionRef.current) {
      const action = pendingActionRef.current
      pendingActionRef.current = null
      await action(token)
    }
  }

  // Expose function to set pending action (for forms and OAuth)
  const setPendingAction = (action: (token: string) => Promise<void>) => {
    pendingActionRef.current = action
  }

  // const [authMethod, setAuthMethod] = useState<"magic-link" | "password">(
  //   "password"
  // )
  // const authMethod = "password"

  return (
    <>
      <Card className="w-full overflow-hidden">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            {isSignUp ? "Sign Up" : "Sign In"}
          </CardTitle>
          <CardDescription className="text-center">
            {`Enter your details below to ${isSignUp ? "create an account" : "login to your account"}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-hidden px-4 sm:px-6">
          {/* <Tabs
            className="w-full"
            value={authMethod}
            onValueChange={(v) => setAuthMethod(v as "magic-link" | "password")}
          >
            <TabsList className="mb-4 grid w-full grid-cols-2">
              <TabsTrigger disabled={loading} value="password">
                Password
              </TabsTrigger>
              <TabsTrigger disabled={loading} value="magic-link">
                Magic Link
              </TabsTrigger>
            </TabsList>

            <TabsContent className="mt-0" value="password">
              <div className="grid gap-4 overflow-hidden">
                <MagicLinkForm
                  email={email}
                  error={error}
                  isSignUp={isSignUp}
                  loading={loading}
                  setEmail={setEmail}
                  onSubmit={handleLoginWithEmail}
                />
                <ProviderButtons
                  isSignUp={isSignUp}
                  loading={loading}
                  onProviderLogin={handleLoginWithProvider}
                />
              </div>
            </TabsContent> */}

          <div className="grid gap-4 overflow-hidden">
            {isSignUp ? (
              <EmailSignupForm
                acceptTerms={acceptTerms}
                email={email}
                executeTurnstile={executeTurnstile}
                setAcceptTerms={setAcceptTerms}
                setEmail={setEmail}
                setPendingAction={setPendingAction}
                setTurnstileStatus={setTurnstileStatus}
                turnstileStatus={turnstileStatus}
                turnstileWidget={
                  enabled ? (
                    <TurnstileWidget
                      className="w-full pt-2"
                      execute={executeTurnstile}
                      onStatusChange={setTurnstileStatus}
                      onToken={async (token) => {
                        await handleTurnstileToken(token)
                      }}
                    />
                  ) : null
                }
                onSubmit={handleEmailPasswordSignUp}
              />
            ) : (
              <EmailPasswordForm
                email={email}
                executeTurnstile={executeTurnstile}
                isSignUp={false}
                setEmail={setEmail}
                setPendingAction={setPendingAction}
                setTurnstileStatus={setTurnstileStatus}
                turnstileStatus={turnstileStatus}
                turnstileWidget={
                  enabled ? (
                    <TurnstileWidget
                      className="w-full pt-2"
                      execute={executeTurnstile}
                      onStatusChange={setTurnstileStatus}
                      onToken={async (token) => {
                        await handleTurnstileToken(token)
                      }}
                    />
                  ) : null
                }
                onSubmit={handleEmailPasswordSignIn}
              />
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}

            <ProviderButtons
              acceptTerms={acceptTerms}
              executeTurnstile={executeTurnstile}
              isSignUp={isSignUp}
              loading={loading}
              setPendingAction={setPendingAction}
              turnstileStatus={turnstileStatus}
              onProviderLogin={handleLoginWithProvider}
            />
          </div>

          {/* </TabsContent>

            <TabsContent className="mt-0" value="magic-link">
              <div className="grid gap-4 overflow-hidden">
                <MagicLinkForm
                  email={email}
                  error={error}
                  isSignUp={isSignUp}
                  loading={loading}
                  setEmail={setEmail}
                  onSubmit={handleLoginWithEmail}
                />
                <ProviderButtons
                  isSignUp={isSignUp}
                  loading={loading}
                  onProviderLogin={handleLoginWithProvider}
                />
              </div>
            </TabsContent>
          </Tabs> */}

          <div className="mt-4 text-center text-sm">
            {isSignUp ? "Already" : "Don't"} have an account?{" "}
            <Link className="underline" href={isSignUp ? "/signin" : "/signup"}>
              {isSignUp ? "Sign in" : "Sign up"}
            </Link>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showModal} onOpenChange={setshowModal}>
        <DialogContent className="w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)]">
          <DialogHeader>
            <DialogTitle>Check your email</DialogTitle>
            <DialogDescription className="text-foreground">
              {/* {authMethod === "magic-link" ? (
                <>
                  A sign {isSignUp ? "up" : "in"} link has been sent to your
                  email address, {email}. Click the link to{" "}
                  {isSignUp ? "sign up" : "sign in"}.
                </>
              ) : ( */}
              <>
                {isSignUp ? (
                  <>
                    A verification link has been sent to your email address,{" "}
                    <span className="font-medium">{email}</span>. Please click
                    the link to verify your account and complete the
                    registration process.
                  </>
                ) : (
                  <>
                    A sign in link has been sent to your email address, {email}.
                    Click the link to sign in.
                  </>
                )}
              </>
              {/* )} */}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}
