"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { createStaffSecret } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Lock, Plus, Eye, EyeOff, Copy, Check, ShieldAlert, Loader2 } from "lucide-react";

interface SecretRow {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export default function VaultPage() {
  const [orgId, setOrgId] = useState<string | null>(null);
  const [secrets, setSecrets] = useState<SecretRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [value, setValue] = useState("");
  const [showValue, setShowValue] = useState(false);
  const [createError, setCreateError] = useState("");

  const fetchSecrets = async () => {
    setLoading(true);
    try {
      const sessionData = await authClient.getSession();
      const activeOrgId = (sessionData?.data?.session as any)?.activeOrganizationId;
      if (!activeOrgId) return;
      setOrgId(activeOrgId);
      const res = await fetch(`/api/vault?orgId=${activeOrgId}`);
      if (res.ok) {
        const data = await res.json();
        setSecrets(data.secrets || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSecrets(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    setCreating(true);
    setCreateError("");
    try {
      await createStaffSecret(orgId, name.trim(), description.trim(), value.trim());
      setName(""); setDescription(""); setValue(""); setShowValue(false);
      setShowCreateModal(false);
      await fetchSecrets();
    } catch (err: any) {
      setCreateError(err.message || "Failed to store secret in vault.");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <Lock className="h-6 w-6 text-primary" />
            Secure Secret Vault
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Store and manage encrypted API keys, passwords, and credentials for client projects.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="h-9 gap-2">
          <Plus className="h-4 w-4" /> Add Secret
        </Button>
      </div>

      <Alert className="border-warning/30 bg-warning/10">
        <ShieldAlert className="h-5 w-5 text-warning shrink-0" />
        <AlertDescription>
          <p className="font-semibold text-warning text-sm">End-to-End Encrypted Credential Storage</p>
          <p className="text-muted-foreground/70 text-xs mt-0.5">
            All vault entries are encrypted at rest. Client reveal actions trigger mandatory audit log entries with timestamp, identity, and IP address.
          </p>
        </AlertDescription>
      </Alert>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading vault contents...
        </div>
      ) : secrets.length === 0 ? (
        <Card className="text-center py-16">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Lock className="h-10 w-10 text-muted" />
            <p className="text-sm">No secrets stored yet. Add your first credential.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {secrets.map((sec) => (
            <Card key={sec.id} className="hover:bg-accent/50 transition-colors">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="rounded-lg bg-muted p-2 border shrink-0">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{sec.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{sec.description || "No description"}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">Added {new Date(sec.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-3 py-1.5 bg-muted border font-mono text-xs text-muted-foreground">
                    &bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;
                  </div>
                  <Button onClick={() => handleCopy(sec.id, sec.id)} variant="outline" size="icon" className="h-8 w-8" title="Copy ID">
                    {copiedId === sec.id ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Vault Entry</DialogTitle>
            <DialogDescription>Store a new encrypted credential, API key, or password securely.</DialogDescription>
          </DialogHeader>
          {createError && (
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{createError}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vault-name">Secret Name</Label>
              <Input id="vault-name" placeholder="e.g. Production DB Password" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vault-desc">Description <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="vault-desc" placeholder="What this credential is used for..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vault-value">Secret Value</Label>
              <div className="relative">
                <Input id="vault-value" type={showValue ? "text" : "password"} placeholder="Paste the secret value here..." className="pr-10 font-mono" value={value} onChange={(e) => setValue(e.target.value)} required />
                <Button type="button" onClick={() => setShowValue(!showValue)} variant="ghost" className="absolute right-1 top-1 h-7 w-7 p-0">
                  {showValue ? <EyeOff className="h-3.5 w-3.5 text-muted-foreground" /> : <Eye className="h-3.5 w-3.5 text-muted-foreground" />}
                </Button>
              </div>
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button type="submit" disabled={creating} onClick={handleCreate}>
              {creating ? "Encrypting..." : "Store Secret"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
