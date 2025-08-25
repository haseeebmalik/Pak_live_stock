"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import Link from "next/link"

type EmailPasswordFormProps = {
  isSignUp?: boolean
  email: string
  setEmail: (email: string) => void
  error?: string
  loading: boolean
  onSubmit: (e: React.FormEvent<HTMLFormElement>, password: string) => void
}

export function EmailPasswordForm({
  isSignUp = false,
  email,
  setEmail,
  error,
  loading,
  onSubmit,
}: EmailPasswordFormProps) {
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit(e, password)
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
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
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          {!isSignUp && (
            <Link
              className="text-sm text-muted-foreground hover:text-primary"
              href="/reset-password"
            >
              Forgot password?
            </Link>
          )}
        </div>
        <div className="relative">
          <Input
            required
            className="pr-10"
            id="password"
            minLength={8}
            placeholder={isSignUp ? "Create a password" : "Enter your password"}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            size="icon"
            type="button"
            variant="ghost"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOffIcon className="size-4 text-muted-foreground" />
            ) : (
              <EyeIcon className="size-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        {isSignUp && (
          <p className="text-xs text-muted-foreground">
            Password must be at least 8 characters long
          </p>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        className="w-full"
        disabled={loading}
        isLoading={loading}
        type="submit"
      >
        {isSignUp ? "Sign up" : "Sign in"}
      </Button>
    </form>
  )
}
