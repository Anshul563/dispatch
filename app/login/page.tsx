"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldCheck, Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--card)_0%,var(--background)_100%)] opacity-60" />

      <Card className="relative z-10 w-full max-w-md border-border/40 bg-card/30 backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center pb-2">
            <div className="rounded-xl bg-muted p-2.5 text-foreground ring-1 ring-border/50">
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
                  <AlertDescription className="text-sm">
                    Check your email inbox! We have dispatched a secure passwordless login token straight to your gateway.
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
                    {loading ? "Processing..." : "Send Magic Sign-In Link"}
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
                  <Label htmlFor="staff-password">Secure Password</Label>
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
                  {loading ? "Authorizing..." : "Authenticate Staff Session"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="justify-center border-t border-border/20 py-4">
          <p className="text-xs text-muted-foreground">
            Powered securely by <span className="font-semibold text-foreground">Dispatch Architecture</span>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
