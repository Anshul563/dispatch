"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Mail, Lock, User, Terminal } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Form Field States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    // Generate a clean URL slug from the company name (e.g., "Pixel Craft" -> "pixel-craft")
    const organizationSlug = companyName
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    try {
      // Better-Auth Enterprise SignUp Handler with nested Organization Provisioning
      const result = await authClient.signUp.email({
        email,
        password,
        name,
        callbackURL: "/dashboard",
      });

      if (result.error) {
        throw new Error(result.error.message || "Failed to create account credentials.");
      }

      // Automatically construct the tenant organization context immediately after credentials register
      await authClient.organization.create({
        name: companyName,
        slug: organizationSlug,
      });

      // Redirect directly into the initialized system dashboard workspace
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Multi-tenant onboarding error pipeline:", err);
      setErrorMessage(err.message || "An unexpected error occurred during workspace generation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-50">
      {/* Background glassmorphic radial layout mapping the system baseline visual style */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.8)_0%,rgba(9,9,11,1)_100%)]" />

      <Card className="relative z-10 w-full max-w-md border-border/40 bg-card/25 backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center pb-2">
            <div className="rounded-xl bg-zinc-900/80 p-2.5 text-zinc-100 ring-1 ring-border/50">
              <Building2 className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight text-zinc-100">
            Deploy Dispatch Instance
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Initialize your premium white-label agency portal framework
          </CardDescription>
        </CardHeader>

        <CardContent>
          {errorMessage && (
            <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-center text-xs text-red-400 animate-in fade-in-50 duration-200">
              ⚠️ {errorMessage}
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* INPUT: AGENCY COMPANY PROFILE CONTAINER */}
            <div className="space-y-2">
              <Label htmlFor="company-name" className="text-zinc-300">Agency / Company Name</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <Input
                  id="company-name"
                  type="text"
                  placeholder="Pixel Craft Studio"
                  className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="border-t border-border/20 my-4 pt-2" />

            {/* INPUT: ADMIN MASTER USER NAME */}
            <div className="space-y-2">
              <Label htmlFor="owner-name" className="text-zinc-300">Administrator Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <Input
                  id="owner-name"
                  type="text"
                  placeholder="Anshul Shakya"
                  className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* INPUT: ADMIN EMAIL */}
            <div className="space-y-2">
              <Label htmlFor="owner-email" className="text-zinc-300">Secure Work Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <Input
                  id="owner-email"
                  type="email"
                  placeholder="owner@agency.com"
                  className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* INPUT: ADMIN SECURE ACCESS PASS */}
            <div className="space-y-2">
              <Label htmlFor="owner-pass" className="text-zinc-300">Master Session Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <Input
                  id="owner-pass"
                  type="password"
                  placeholder="••••••••••••"
                  className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full mt-2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 transition-all active:translate-y-px font-semibold uppercase tracking-wider text-xs h-10">
              {loading ? "Allocating SaaS Space..." : "Provision Instance & Dashboard"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col items-center justify-center border-t border-border/20 py-4 gap-2">
          <p className="text-xs text-zinc-400">
            Already have an active instance?{" "}
            <a href="/login" className="font-semibold text-zinc-200 underline underline-offset-4 hover:text-white transition-colors">
              Authenticate here
            </a>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}