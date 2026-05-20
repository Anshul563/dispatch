"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, Mail, Lock, User } from "lucide-react";

export default function LoginPage() {
  // Loading states for asynchronous auth queries
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Handler: Passwordless Magic Link for Clients
  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authClient.signIn.magicLink({
        email,
        callbackURL: "/dashboard",
      });
      setMagicLinkSent(true);
    } catch (err) {
      console.error("Magic link initiation error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handler: Traditional Username/Password for Agency Staff
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authClient.signIn.email({
        email,
        password,
        callbackURL: "/dashboard",
      });
    } catch (err) {
      console.error("Credential login failure:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-50">
      {/* Background glassmorphic radial layout */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.8)_0%,rgba(9,9,11,1)_100%)]" />

      <Card className="relative z-10 w-full max-w-md border-border/40 bg-card/25 backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center pb-2">
            <div className="rounded-xl bg-zinc-900/80 p-2.5 text-zinc-100 ring-1 ring-border/50">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight text-zinc-100">
            Welcome to Dispatch
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Access your secure workspace or portal
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="client" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-zinc-950/60 p-1 border border-border/50 rounded-lg">
              <TabsTrigger value="client" className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-400 text-sm">
                Client Portal
              </TabsTrigger>
              <TabsTrigger value="staff" className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-400 text-sm">
                Agency Staff
              </TabsTrigger>
            </TabsList>

            {/* TAB: PASSWORDLESS CLIENTS */}
            <TabsContent value="client" className="space-y-4 pt-4">
              {magicLinkSent ? (
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-center text-sm text-emerald-400 animate-in fade-in-50 duration-300">
                  ⚡ Check your email inbox! We have dispatched a secure passwordless login token straight to your gateway.
                </div>
              ) : (
                <form onSubmit={handleMagicLinkSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="client-email" className="text-zinc-300">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                      <Input
                        id="client-email"
                        type="email"
                        placeholder="name@company.com"
                        className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                        value={email}
                        onChange={(e: { target: { value: React.SetStateAction<string>; }; }) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 transition-all active:translate-y-px font-semibold uppercase tracking-wider text-xs h-10">
                    {loading ? "Processing Secure Vector..." : "Send Magic Sign-In Link"}
                  </Button>
                </form>
              )}
            </TabsContent>

            {/* TAB: CREDENTIALED AGENCY STAFF */}
            <TabsContent value="staff" className="space-y-4 pt-4">
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="staff-email" className="text-zinc-300">Work Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                    <Input
                      id="staff-email"
                      type="email"
                      placeholder="you@agency.com"
                      className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                      value={email}
                      onChange={(e: { target: { value: React.SetStateAction<string>; }; }) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="staff-password" className="text-zinc-300">Secure Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                    <Input
                      id="staff-password"
                      type="password"
                      className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                      value={password}
                      onChange={(e: { target: { value: React.SetStateAction<string>; }; }) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 transition-all active:translate-y-px font-semibold uppercase tracking-wider text-xs h-10">
                  {loading ? "Authorizing Token Matrix..." : "Authenticate Staff Session"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="justify-center border-t border-border/20 py-4">
          <p className="text-xs text-zinc-500">
            Powered securely by <span className="font-semibold text-zinc-400">Dispatch Architecture</span>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}