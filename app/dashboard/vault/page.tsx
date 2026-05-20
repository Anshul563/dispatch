"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { createStaffSecret } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Plus, Eye, EyeOff, Copy, Check, ShieldAlert, Loader2, X } from "lucide-react";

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
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-3">
            <Lock className="h-6 w-6 text-primary" />
            Secure Secret Vault
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Store and manage encrypted API keys, passwords, and credentials for client projects.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-primary text-primary-foreground hover:opacity-90 h-9 gap-2">
          <Plus className="h-4 w-4" /> Add Secret
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-amber-300 text-sm">End-to-End Encrypted Credential Storage</p>
          <p className="text-amber-400/70 text-xs mt-0.5">
            All vault entries are encrypted at rest. Client reveal actions trigger mandatory audit log entries with timestamp, identity, and IP address.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-zinc-500">
          <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading vault contents...
        </div>
      ) : secrets.length === 0 ? (
        <Card className="border-border/30 bg-card/10 text-center py-16">
          <div className="flex flex-col items-center gap-3 text-zinc-500">
            <Lock className="h-10 w-10 text-zinc-700" />
            <p className="text-sm">No secrets stored yet. Add your first credential.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {secrets.map((sec) => (
            <Card key={sec.id} className="border-border/30 bg-card/20 backdrop-blur-md hover:border-border/60 transition-all">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="rounded-lg bg-zinc-900 p-2 border border-border/30 shrink-0">
                    <Lock className="h-4 w-4 text-zinc-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-200 truncate">{sec.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{sec.description || "No description"}</p>
                    <p className="text-[10px] text-zinc-600 font-mono mt-0.5">Added {new Date(sec.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-3 py-1.5 bg-zinc-950/60 border border-border/20 rounded-lg font-mono text-xs text-zinc-500">
                    ••••••••
                  </div>
                  <Button onClick={() => handleCopy(sec.id, sec.id)} variant="outline" className="h-8 w-8 p-0 border-border/40 hover:bg-zinc-900" title="Copy ID">
                    {copiedId === sec.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg border-border/40 bg-zinc-900 text-zinc-100 ring-1 ring-border/50">
            <CardHeader className="flex flex-row items-start justify-between pb-4">
              <div>
                <CardTitle className="text-lg font-bold">New Vault Entry</CardTitle>
                <CardDescription className="text-xs text-zinc-400 mt-1">Store a new encrypted credential, API key, or password securely.</CardDescription>
              </div>
              <Button onClick={() => setShowCreateModal(false)} variant="ghost" className="h-8 w-8 p-0 hover:bg-zinc-800">
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {createError && (
                <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{createError}</div>
              )}
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="vault-name" className="text-zinc-300">Secret Name</Label>
                  <Input id="vault-name" placeholder="e.g. Production DB Password" className="border-border bg-zinc-950/20 text-zinc-100" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vault-desc" className="text-zinc-300">Description <span className="text-zinc-600">(optional)</span></Label>
                  <Input id="vault-desc" placeholder="What this credential is used for..." className="border-border bg-zinc-950/20 text-zinc-100" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vault-value" className="text-zinc-300">Secret Value</Label>
                  <div className="relative">
                    <Input id="vault-value" type={showValue ? "text" : "password"} placeholder="Paste the secret value here..." className="pr-10 border-border bg-zinc-950/20 text-zinc-100 font-mono" value={value} onChange={(e) => setValue(e.target.value)} required />
                    <Button type="button" onClick={() => setShowValue(!showValue)} variant="ghost" className="absolute right-1 top-1 h-7 w-7 p-0 hover:bg-zinc-800">
                      {showValue ? <EyeOff className="h-3.5 w-3.5 text-zinc-500" /> : <Eye className="h-3.5 w-3.5 text-zinc-500" />}
                    </Button>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" onClick={() => setShowCreateModal(false)} variant="outline" className="w-1/2 border-border/40 hover:bg-zinc-950 text-xs">Cancel</Button>
                  <Button type="submit" disabled={creating} className="w-1/2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-xs font-semibold h-10">
                    {creating ? "Encrypting & Storing..." : "Store Secret"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
