"use client"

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
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import Link from "next/link"

import { useSignIn } from "../../_hooks/useSignIn"

type AuthProps = {
  isSignUp?: boolean
}

export function Auth({ isSignUp = false }: AuthProps) {
  const {
    email,
    setEmail,
    error,
    showModal,
    setshowModal,
    handleLoginWithEmail,
    handleLoginWithProvider,
    loading,
  } = useSignIn({ isSignUp })

  return (
    <>
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">
            {isSignUp ? "Sign Up" : "Sign In"}
          </CardTitle>
          <CardDescription>
            {`Enter your email below to ${isSignUp ? "sign up" : "login to your account"}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <form className="space-y-4" onSubmit={handleLoginWithEmail}>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  required
                  id="email"
                  placeholder="m@example.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error && <p className="text-destructive">{error}</p>}
              </div>
              <div className="grid gap-2" />
              <Button
                className="w-full"
                disabled={loading}
                isLoading={loading}
                type="submit"
              >
                {isSignUp ? "Sign up" : "Sign in"}
              </Button>
            </form>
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
              onClick={() => handleLoginWithProvider("google")}
            >
              {isSignUp ? "Sign up" : "Sign in"} with Google
            </Button>
            <Button
              className="w-full"
              disabled={loading}
              isLoading={loading}
              variant="outline"
              onClick={() => handleLoginWithProvider("github")}
            >
              {isSignUp ? "Sign up" : "Sign in"} with Github
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            {isSignUp ? "Already" : "Don't"} have an account?{" "}
            <Link className="underline" href={isSignUp ? "/signin" : "/signup"}>
              {isSignUp ? "Sign in" : "Sign up"}
            </Link>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showModal} onOpenChange={setshowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Check your email</DialogTitle>
            <DialogDescription>
              A sign {isSignUp ? "up" : "in"} link has been sent to your email
              address, {email}. Click the link to{" "}
              {isSignUp ? "sign up" : "sign in"}.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}
