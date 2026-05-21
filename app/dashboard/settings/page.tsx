"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UserPlus } from "lucide-react";

export default function AgencySettingsPage() {
  const [loading, setLoading] = useState(false);
  const [clientEmail, setClientEmail] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");

  const handleSendInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setInviteStatus("");
    try {
      const result = await authClient.organization.inviteMember({
        email: clientEmail,
        role: "client",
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
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Workspace Management</h1>
        <p className="text-sm text-muted-foreground">Manage your organization settings and invite team members.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <UserPlus className="h-5 w-5" /> Invite Client
          </CardTitle>
          <CardDescription>
            Dispatches an administrative onboarding invitation link mapped strictly to this Better-Auth Organization token space.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {inviteStatus && (
            <Alert className="mb-6">
              <AlertDescription>{inviteStatus}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSendInvitation} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="client-target-email">Client Representative Email</Label>
              <Input id="client-target-email" type="email" placeholder="contact@clientdomain.com" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} required />
            </div>
            <Button type="submit" disabled={loading}>
              Dispatch Workspace Invitation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
