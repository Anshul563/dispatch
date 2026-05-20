"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, ShieldAlert } from "lucide-react";

export default function TwoFactorVerification() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { error: verifyError } = await authClient.twoFactor.verifyTotp({
        code: code.trim(),
      });

      if (verifyError) {
        setError(verifyError.message || "Invalid two-factor verification code.");
      } else {
        // Redirect to dashboard on successful verification
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-50 relative overflow-hidden">
      {/* Background glassmorphic radial layout */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.8)_0%,rgba(9,9,11,1)_100%)]" />

      <Card className="relative z-10 w-full max-w-md border-border/40 bg-card/25 backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center pb-2">
            <div className="rounded-xl bg-zinc-900/80 p-2.5 text-zinc-100 ring-1 ring-border/50">
              <KeyRound className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight text-zinc-100">
            Step-Up Security Verification
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Please enter the 6-digit TOTP code from your authenticator app.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400 animate-in fade-in-50 duration-200">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="totp-code" className="text-zinc-300">Authentication Code</Label>
              <Input
                id="totp-code"
                type="text"
                maxLength={6}
                pattern="[0-9]*"
                inputMode="numeric"
                placeholder="000000"
                className="text-center tracking-[0.75em] text-xl font-mono border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary h-12"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
                autoFocus
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 transition-all active:translate-y-px font-semibold uppercase tracking-wider text-xs h-10">
              {loading ? "Authenticating Session..." : "Verify Identity"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
