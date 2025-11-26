"use client"

// import { type FormEvent } from "react"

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

import { EmailPasswordForm } from "./EmailPasswordForm"
import { EmailSignupForm } from "./EmailSignupForm"
import { useSignIn } from "../../_hooks/useSignIn"

function ProviderButtons({
  isSignUp,
  loading,
  onProviderLogin,
}: {
  isSignUp: boolean
  loading: boolean
  onProviderLogin: (provider: "google" /* | "github" */) => Promise<void>
}) {
  return (
    <>
      <section className="flex items-center gap-4">
        <hr className="flex-1 border-foregroundGrey" />
        <p className="text-center text-foregroundGrey">or</p>
        <hr className="flex-1 border-foregroundGrey" />
      </section>
      <Button
        className="w-full"
        disabled={loading}
        isLoading={loading}
        variant="outline"
        onClick={() => void onProviderLogin("google")}
      >
        {isSignUp ? "Sign up" : "Sign in"} with Google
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
  const {
    email,
    setEmail,
    // error,
    showModal,
    setshowModal,
    // handleLoginWithEmail,
    handleEmailPasswordSignIn,
    handleEmailPasswordSignUp,
    handleLoginWithProvider,
    loading,
  } = useSignIn({ isSignUp })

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
                email={email}
                setEmail={setEmail}
                onSubmit={handleEmailPasswordSignUp}
              />
            ) : (
              <EmailPasswordForm
                email={email}
                isSignUp={false}
                setEmail={setEmail}
                onSubmit={handleEmailPasswordSignIn}
              />
            )}
            <ProviderButtons
              isSignUp={isSignUp}
              loading={loading}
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
            <DialogDescription>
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
