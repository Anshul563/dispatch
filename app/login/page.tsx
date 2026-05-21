"use client"

import React, { useState, Suspense } from "react"
import { authClient } from "@/lib/auth-client"
import { resetPasswordVia2FA } from "./reset-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ShieldCheck, Mail, Lock, ArrowRight, KeyRound, Send, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

function LoginPageContent() {
  const searchParams = useSearchParams()
  const resetSuccess = searchParams.get("reset") === "true"

  const [loading, setLoading] = useState(false)
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotSuccess, setForgotSuccess] = useState("")
  const [forgotError, setForgotError] = useState("")
  const [forgotTab, setForgotTab] = useState<"email" | "2fa">("email")
  const [totpCode, setTotpCode] = useState("")
  const [totpVerified, setTotpVerified] = useState(false)

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const { error } = await authClient.signIn.magicLink({
        email,
        callbackURL: "/dashboard",
      })
      if (error) {
        setError(error.message || "Could not send sign-in link.")
      } else {
        setMagicLinkSent(true)
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/dashboard",
      })
      if (error) {
        setError(error.message || "Invalid email or password.")
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setForgotLoading(true)
    setForgotError("")
    setForgotSuccess("")
    try {
      const { error } = await authClient.requestPasswordReset({
        email: forgotEmail,
        redirectTo: `${window.location.origin}/login`,
      })
      if (error) {
        setForgotError(error.message || "Could not send reset email.")
      } else {
        setForgotSuccess("Password reset email sent. Check your inbox.")
      }
    } catch (err) {
      setForgotError("An unexpected error occurred.")
    } finally {
      setForgotLoading(false)
    }
  }

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault()
    setForgotLoading(true)
    setForgotError("")
    try {
      const result = await resetPasswordVia2FA(forgotEmail, totpCode)
      if (result.error) {
        setForgotError(result.error)
      } else {
        setTotpVerified(true)
        setForgotSuccess("Identity verified. Password reset email sent.")
      }
    } catch (err) {
      setForgotError("An unexpected error occurred.")
    } finally {
      setForgotLoading(false)
    }
  }

  const handleResetDialogOpen = (emailValue: string) => {
    setForgotEmail(emailValue)
    setForgotOpen(true)
    setForgotSuccess("")
    setForgotError("")
    setForgotTab("email")
    setTotpCode("")
    setTotpVerified(false)
  }

  if (resetSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md border-border bg-card text-center">
          <CardHeader>
            <div className="flex justify-center pb-2">
              <div className="rounded-xl bg-success/15 p-2.5 text-success">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-2xl font-semibold tracking-tight">
              Password updated
            </CardTitle>
            <CardDescription>
              Your password has been changed. Sign in with your new password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button className="w-full">Sign in</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center pb-2">
            <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Welcome to Dispatch
          </CardTitle>
          <CardDescription>
            Access your secure workspace or portal
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="client" className="w-full">
            <TabsList className="grid w-full grid-cols-2 p-1">
              <TabsTrigger value="client" className="text-sm">
                Client Portal
              </TabsTrigger>
              <TabsTrigger value="staff" className="text-sm">
                Agency Staff
              </TabsTrigger>
            </TabsList>

            <TabsContent value="client" className="space-y-4 pt-4">
              {magicLinkSent ? (
                <Alert className="border-success/30 bg-success/10">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <AlertDescription className="text-sm">
                    Check your email! A secure sign-in link has been sent.
                  </AlertDescription>
                </Alert>
              ) : (
                <form onSubmit={handleMagicLinkSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="client-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="client-email"
                        type="email"
                        placeholder="name@company.com"
                        className="pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Sending..." : "Send Sign-In Link"}
                  </Button>
                </form>
              )}
            </TabsContent>

            <TabsContent value="staff" className="space-y-4 pt-4">
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="staff-email">Work Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="staff-email"
                      type="email"
                      placeholder="you@agency.com"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="staff-password">Password</Label>
                    <button
                      type="button"
                      onClick={() => handleResetDialogOpen(email)}
                      className="text-xs text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="staff-password"
                      type="password"
                      className="pl-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 border-t border-border py-4">
          <p className="text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-primary hover:underline font-medium">
              Create one
            </Link>
          </p>
          <p className="text-xs text-muted-foreground">
            Powered by <span className="font-semibold text-foreground">Dispatch</span>
          </p>
        </CardFooter>
      </Card>

      <ForgotPasswordDialog
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        email={forgotEmail}
        onEmailChange={setForgotEmail}
        tab={forgotTab}
        onTabChange={setForgotTab}
        loading={forgotLoading}
        success={forgotSuccess}
        error={forgotError}
        totpCode={totpCode}
        onTotpCodeChange={setTotpCode}
        totpVerified={totpVerified}
        onSubmitEmail={handleForgotPassword}
        onSubmit2FA={handleVerify2FA}
      />
    </div>
  )
}

function ForgotPasswordDialog({
  open,
  onOpenChange,
  email,
  onEmailChange,
  tab,
  onTabChange,
  loading,
  success,
  error,
  totpCode,
  onTotpCodeChange,
  totpVerified,
  onSubmitEmail,
  onSubmit2FA,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  email: string
  onEmailChange: (email: string) => void
  tab: "email" | "2fa"
  onTabChange: (tab: "email" | "2fa") => void
  loading: boolean
  success: string
  error: string
  totpCode: string
  onTotpCodeChange: (code: string) => void
  totpVerified: boolean
  onSubmitEmail: (e: React.FormEvent) => Promise<void>
  onSubmit2FA: (e: React.FormEvent) => Promise<void>
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            Reset password
          </DialogTitle>
          <DialogDescription>
            Choose how you want to reset your password.
          </DialogDescription>
        </DialogHeader>

        {success && (
          <Alert className="border-success/30 bg-success/10">
            <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
            <AlertDescription className="text-sm">{success}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={tab} onValueChange={(v) => onTabChange(v as "email" | "2fa")} className="w-full">
          <TabsList className="grid w-full grid-cols-2 p-1">
            <TabsTrigger value="email" className="text-sm">
              <Mail className="mr-1.5 h-3.5 w-3.5" />
              Email reset
            </TabsTrigger>
            <TabsTrigger value="2fa" className="text-sm">
              <KeyRound className="mr-1.5 h-3.5 w-3.5" />
              2FA verify
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="pt-4">
            <form onSubmit={onSubmitEmail} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email address</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="you@agency.com"
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">
                We will send a password reset link to this email address.
              </p>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send reset email"}
                  <Send className="ml-2 h-4 w-4" />
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="2fa" className="pt-4">
            {!totpVerified ? (
              <form onSubmit={onSubmit2FA} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email-2fa">Email address</Label>
                  <Input
                    id="reset-email-2fa"
                    type="email"
                    placeholder="you@agency.com"
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totp-input">Authenticator code</Label>
                  <Input
                    id="totp-input"
                    type="text"
                    maxLength={6}
                    placeholder="000000"
                    className="text-center tracking-[0.5em] text-lg font-mono"
                    value={totpCode}
                    onChange={(e) => onTotpCodeChange(e.target.value.replace(/\D/g, ""))}
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Enter the 6-digit code from your authenticator app to verify your identity.
                </p>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading || totpCode.length !== 6}>
                    {loading ? "Verifying..." : "Verify & send reset"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </DialogFooter>
              </form>
            ) : (
              <div className="space-y-4 text-center py-4">
                <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
                <p className="text-sm text-muted-foreground">
                  Your identity has been verified. A password reset link has been sent to your email.
                </p>
                <Button onClick={() => onOpenChange(false)} className="w-full">
                  Done
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md border-border bg-card">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center pb-2">
              <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
                <ShieldCheck className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-2xl font-semibold tracking-tight">
              Welcome to Dispatch
            </CardTitle>
            <CardDescription>Loading...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}
