"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { updateTenantBranding } from "./actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sliders, UserPlus, Sparkles, CheckCircle2 } from "lucide-react";

export default function AgencySettingsPage() {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Branding States
  const [primaryHex, setPrimaryHex] = useState("#3b82f6");
  const [borderRadius, setBorderRadius] = useState(5);
  const [logoUrl, setLogoUrl] = useState("");

  // Client Invitation States
  const [clientEmail, setClientEmail] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");

  // Handler: Update Branding Configs
  const handleBrandingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");
    try {
      await updateTenantBranding({ primaryHex, borderRadius, logoUrl });
      setSuccessMessage("Branding tokens synchronized and pushed successfully!");
    } catch (err) {
      console.error("Failed to commit brand update:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handler: Trigger Better-Auth Client Invitation Routine
  const handleSendInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setInviteStatus("");
    try {
      // Better-Auth Core Native Invitation Pipeline
      const result = await authClient.organization.inviteMember({
        email: clientEmail,
        role: "client", // Custom restricted portal scope role
        resend: true,
      });

      if (result.error) {
        throw new Error(result.error.message || "Invitation request rejected.");
      }

      setInviteStatus(`Secure workspace invitation dispatched to ${clientEmail}`);
      setClientEmail("");
    } catch (err: unknown) {
      console.error("Better-Auth internal organization invitation error:", err);
      setInviteStatus(err instanceof Error ? err.message : "Failed to send invitation. Check admin configurations.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6 text-zinc-100">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Workspace Management</h1>
        <p className="text-sm text-zinc-400">Configure your global tenant settings, white-label palettes, and client nodes.</p>
      </div>

      <Tabs defaultValue="branding" className="w-full space-y-6">
        <TabsList className="bg-zinc-950/60 border border-border/50 p-1 w-full max-w-md grid grid-cols-2 rounded-lg">
          <TabsTrigger value="branding" className="flex items-center gap-2 text-sm">
            <Sliders className="h-4 w-4" /> White-Label Settings
          </TabsTrigger>
          <TabsTrigger value="invitations" className="flex items-center gap-2 text-sm">
            <UserPlus className="h-4 w-4" /> Client Invitation
          </TabsTrigger>
        </TabsList>

        {/* PANEL: WHITE-LABEL BRAND CONFIGURATION */}
        <TabsContent value="branding">
          <Card className="border-border/40 bg-card/25 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-xl">Custom Client Experience</CardTitle>
              <CardDescription className="text-zinc-400">
                Overhaul UI constants in real-time. Changes affect how client layouts parse elements globally.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {successMessage && (
                <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> {successMessage}
                </div>
              )}

              <form onSubmit={handleBrandingSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="brand-hex" className="text-zinc-300">Primary Theme Palette (Hex)</Label>
                    <div className="flex gap-3">
                      <Input
                        id="brand-hex"
                        type="text"
                        placeholder="#000000"
                        className="border-border bg-zinc-950/30 focus-visible:border-b-primary"
                        value={primaryHex}
                        onChange={(e) => setPrimaryHex(e.target.value)}
                      />
                      <div 
                        className="h-10 w-12 rounded-lg border border-border/80 transition-all shadow-md"
                        style={{ backgroundColor: primaryHex }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="border-radius" className="text-zinc-300">Border Rounding Radius (rem)</Label>
                    <Input
                      id="border-radius"
                      type="number"
                      step="0.1"
                      min="0"
                      max="2"
                      className="border-border bg-zinc-950/30 focus-visible:border-b-primary"
                      value={borderRadius}
                      onChange={(e) => setBorderRadius(parseFloat(e.target.value))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo-url" className="text-zinc-300">Vector Logo URL</Label>
                  <Input
                    id="logo-url"
                    type="url"
                    placeholder="https://your-asset-bucket.com/logo.svg"
                    className="border-border bg-zinc-950/30 focus-visible:border-b-primary"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                  />
                </div>

                <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm active:translate-y-px">
                  <Sparkles className="mr-2 h-4 w-4" /> {loading ? "Syncing Engine Map..." : "Commit Dynamic Tokens"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PANEL: DISPATCH CLIENT INVITATIONS */}
        <TabsContent value="invitations">
          <Card className="border-border/40 bg-card/25 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-xl">Invite Client Contexts</CardTitle>
              <CardDescription className="text-zinc-400">
                Dispatches an administrative onboarding invitation link mapped strictly to this Better-Auth Organization token space.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {inviteStatus && (
                <div className="mb-6 rounded-lg border border-border/40 bg-zinc-950/50 p-3 text-sm text-zinc-350">
                  {inviteStatus}
                </div>
              )}

              <form onSubmit={handleSendInvitation} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="client-target-email" className="text-zinc-300">Client Representative Email</Label>
                  <Input
                    id="client-target-email"
                    type="email"
                    placeholder="contact@clientdomain.com"
                    className="border-border bg-zinc-950/30 focus-visible:border-b-primary"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm active:translate-y-px">
                  Dispatch Workspace Invitation
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
