"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  approvePortalMilestone,
  getPortalData,
  payPortalInvoice,
  revealPortalSecret,
  updatePortalUsername,
} from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Activity,
  Building2,
  Check,
  CheckCircle2,
  Clipboard,
  CreditCard,
  Eye,
  FileCheck2,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type PortalSession = {
  user: {
    id: string;
    name: string;
    email: string;
    username?: string | null;
  };
};

type PortalOrganization = {
  id: string;
  name: string;
  slug: string;
};

type PortalTenant = {
  logoUrl?: string | null;
};

type Milestone = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  progress: number;
  approvalIp?: string | null;
};

type Invoice = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  description?: string | null;
  dueDate?: Date | string | null;
};

type Secret = {
  id: string;
  name: string;
  description?: string | null;
  value: string;
};

type AuditLog = {
  id: string;
  action: string;
  ipAddress?: string | null;
  details?: string | null;
  createdAt: Date | string;
};

type PortalState = {
  org: PortalOrganization | null;
  tenant: PortalTenant | null;
  milestones: Milestone[];
  invoices: Invoice[];
  secrets: Secret[];
  auditLogs: AuditLog[];
  session: PortalSession | null;
};

const emptyPortalState: PortalState = {
  org: null,
  tenant: null,
  milestones: [],
  invoices: [],
  secrets: [],
  auditLogs: [],
  session: null,
};

export default function ClientPortal({ params }: { params: Promise<{ agencySlug: string }> }) {
  const { agencySlug } = use(params);
  const [portal, setPortal] = useState<PortalState>(emptyPortalState);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [usernameLoading, setUsernameLoading] = useState(false);
  const [revealModalSecretId, setRevealModalSecretId] = useState<string | null>(null);
  const [revealError, setRevealError] = useState("");
  const [revealedValue, setRevealedValue] = useState("");
  const [revealing, setRevealing] = useState(false);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const loadPortalData = async () => {
    try {
      const data = await getPortalData(agencySlug);
      if ("error" in data) {
        setAuthError(data.error || "Organization not found.");
        return;
      }

      setPortal({
        org: data.organization as PortalOrganization,
        tenant: data.tenantSettings as PortalTenant | null,
        milestones: data.milestones as Milestone[],
        invoices: data.invoices as Invoice[],
        secrets: data.secrets as Secret[],
        auditLogs: data.auditLogs as AuditLog[],
        session: data.session as PortalSession | null,
      });
    } catch (err) {
      console.error(err);
      setAuthError("Failed to load this client portal.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const data = await getPortalData(agencySlug);
        if (!mounted) return;

        if ("error" in data) {
          setAuthError(data.error || "Organization not found.");
          return;
        }

        setPortal({
          org: data.organization as PortalOrganization,
          tenant: data.tenantSettings as PortalTenant | null,
          milestones: data.milestones as Milestone[],
          invoices: data.invoices as Invoice[],
          secrets: data.secrets as Secret[],
          auditLogs: data.auditLogs as AuditLog[],
          session: data.session as PortalSession | null,
        });
      } catch (err) {
        if (!mounted) return;
        console.error(err);
        setAuthError("Failed to load this client portal.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, [agencySlug]);

  const approvedMilestones = useMemo(
    () => portal.milestones.filter((milestone) => milestone.status === "approved").length,
    [portal.milestones],
  );

  const openInvoiceTotal = useMemo(
    () =>
      portal.invoices
        .filter((invoice) => invoice.status !== "paid")
        .reduce((sum, invoice) => sum + invoice.amount, 0),
    [portal.invoices],
  );

  const pendingMilestones = portal.milestones.length - approvedMilestones;
  const currentUser = portal.session?.user;

  const handleMagicSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.magicLink({
        email: emailInput.trim(),
        callbackURL: window.location.href,
      });

      if (error) {
        setAuthError(error.message || "Could not send the sign-in link.");
      } else {
        setMagicLinkSent(true);
      }
    } catch (err) {
      console.error(err);
      setAuthError("An unexpected sign-in error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleUsernameSetup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newUsername.trim() || !currentUser) return;

    setUsernameLoading(true);
    try {
      await updatePortalUsername(currentUser.id, newUsername.trim());
      await loadPortalData();
    } catch (err) {
      console.error(err);
      setAuthError("Could not claim that username. Try another one.");
    } finally {
      setUsernameLoading(false);
    }
  };

  const handleApproveMilestone = async (milestoneId: string) => {
    if (!portal.org) return;

    try {
      await approvePortalMilestone(milestoneId, portal.org.id, "127.0.0.1", navigator.userAgent);
      await loadPortalData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestReveal = (secretId: string) => {
    setRevealModalSecretId(secretId);
    setRevealError("");
    setRevealedValue("");
  };

  const handleConfirmReveal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!portal.org || !revealModalSecretId) return;

    setRevealing(true);
    setRevealError("");

    try {
      const { decryptedValue } = await revealPortalSecret(
        revealModalSecretId,
        portal.org.id,
        "127.0.0.1",
        navigator.userAgent,
      );
      setRevealedValue(decryptedValue);
      await loadPortalData();
    } catch (err) {
      setRevealError(err instanceof Error ? err.message : "Secret reveal failed.");
    } finally {
      setRevealing(false);
    }
  };

  const handlePayInvoice = async () => {
    if (!portal.org || !paymentModalInvoice) return;

    setPaying(true);
    setPaymentSuccess(false);

    try {
      await payPortalInvoice(paymentModalInvoice.id, portal.org.id, "127.0.0.1", navigator.userAgent);
      setPaymentSuccess(true);
      window.setTimeout(() => {
        setPaymentModalInvoice(null);
        void loadPortalData();
      }, 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setPaying(false);
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="flex items-center gap-3 rounded-md border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-300">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Loading secure portal
        </div>
      </div>
    );
  }

  if (!portal.session) {
    return (
      <main className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex min-h-[42vh] flex-col justify-between bg-zinc-100 px-6 py-8 text-zinc-950 sm:px-10 lg:min-h-screen">
          <LogoLockup orgName={portal.org?.name} logoUrl={portal.tenant?.logoUrl} dark={false} />
          <div className="max-w-2xl space-y-5 py-12">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Client approval portal</p>
            <h1 className="text-4xl font-semibold leading-tight tracking-normal sm:text-5xl">
              Review work, approve milestones, and manage secure handoff.
            </h1>
            <p className="max-w-xl text-base leading-7 text-zinc-600">
              Sign in with your email to view deliverables, outstanding invoices, shared credentials, and the audit trail for this workspace.
            </p>
          </div>
          <div className="grid gap-3 text-sm text-zinc-600 sm:grid-cols-3">
            <MetricPill icon={<FileCheck2 className="h-4 w-4" />} label={`${portal.milestones.length} deliverables`} />
            <MetricPill icon={<CreditCard className="h-4 w-4" />} label={`${portal.invoices.length} invoices`} />
            <MetricPill icon={<KeyRound className="h-4 w-4" />} label={`${portal.secrets.length} vault items`} />
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10">
          <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/70">
            <CardHeader>
              <CardTitle className="text-xl text-zinc-50">Request access link</CardTitle>
              <CardDescription className="text-zinc-400">
                We will email a one-time sign-in link to your client address.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {authError && <Notice tone="error">{authError}</Notice>}
              {magicLinkSent ? (
                <Notice tone="success">Sign-in link sent. Check your inbox to continue.</Notice>
              ) : (
                <form onSubmit={handleMagicSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="client-portal-email" className="text-zinc-300">
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                      <Input
                        id="client-portal-email"
                        type="email"
                        placeholder="name@company.com"
                        className="h-11 border-zinc-700 bg-zinc-950/60 pl-10 text-zinc-100"
                        value={emailInput}
                        onChange={(event) => setEmailInput(event.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="h-11 w-full bg-primary text-primary-foreground">
                    Send sign-in link
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    );
  }

  if (!currentUser?.username) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-10">
        <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/70">
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl text-zinc-50">Create your portal handle</CardTitle>
            <CardDescription className="text-zinc-400">
              This name appears on approvals and audit entries.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {authError && <Notice tone="error">{authError}</Notice>}
            <form onSubmit={handleUsernameSetup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-username" className="text-zinc-300">
                  Username
                </Label>
                <Input
                  id="new-username"
                  type="text"
                  placeholder="client_ops"
                  className="h-11 border-zinc-700 bg-zinc-950/60 text-zinc-100"
                  value={newUsername}
                  onChange={(event) => setNewUsername(event.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={usernameLoading} className="h-11 w-full bg-primary text-primary-foreground">
                {usernameLoading ? "Saving profile" : "Continue"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <LogoLockup orgName={portal.org?.name} logoUrl={portal.tenant?.logoUrl} dark />
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-md border border-zinc-800 px-3 py-2 text-right">
              <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Signed in</p>
              <p className="text-sm font-medium text-zinc-200">@{currentUser.username}</p>
            </div>
            <Button onClick={handleSignOut} variant="outline" className="h-10 border-zinc-700 text-zinc-200">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <section className="border-b border-zinc-800 bg-zinc-900/40">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">Client workspace</p>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-normal text-zinc-50 sm:text-4xl">
              {portal.org?.name || "Portal"} project command center
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-zinc-400">
              Track deliverables, approve completed work, settle invoices, and reveal shared credentials with every action written to the ledger.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
            <Stat label="Pending" value={pendingMilestones.toString()} icon={<Activity className="h-4 w-4" />} />
            <Stat label="Approved" value={approvedMilestones.toString()} icon={<CheckCircle2 className="h-4 w-4" />} />
            <Stat label="Open due" value={formatMoney(openInvoiceTotal)} icon={<CreditCard className="h-4 w-4" />} />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-6">
          <SectionHeader title="Deliverables" detail={`${portal.milestones.length} total`} icon={<FileCheck2 className="h-4 w-4" />} />
          <div className="space-y-3">
            {portal.milestones.length === 0 ? (
              <EmptyState title="No deliverables yet" detail="Your agency has not published project milestones for review." />
            ) : (
              portal.milestones.map((milestone) => (
                <MilestoneRow
                  key={milestone.id}
                  milestone={milestone}
                  username={currentUser.username || currentUser.name}
                  onApprove={() => handleApproveMilestone(milestone.id)}
                />
              ))
            )}
          </div>

          <SectionHeader title="Security ledger" detail={`${portal.auditLogs.length} events`} icon={<ShieldCheck className="h-4 w-4" />} />
          <AuditTable logs={portal.auditLogs} />
        </section>

        <aside className="space-y-6">
          <SectionHeader title="Invoices" detail={formatMoney(openInvoiceTotal)} icon={<CreditCard className="h-4 w-4" />} />
          <div className="space-y-3">
            {portal.invoices.length === 0 ? (
              <EmptyState title="No invoices" detail="Nothing is due right now." compact />
            ) : (
              portal.invoices.map((invoice) => (
                <InvoiceCard
                  key={invoice.id}
                  invoice={invoice}
                  onPay={() => {
                    setPaymentModalInvoice(invoice);
                    setPaymentSuccess(false);
                  }}
                />
              ))
            )}
          </div>

          <SectionHeader title="Vault" detail={`${portal.secrets.length} items`} icon={<Lock className="h-4 w-4" />} />
          <div className="space-y-3">
            {portal.secrets.length === 0 ? (
              <EmptyState title="Vault empty" detail="Shared credentials will appear here." compact />
            ) : (
              portal.secrets.map((secret) => (
                <SecretCard key={secret.id} secret={secret} onReveal={() => handleRequestReveal(secret.id)} />
              ))
            )}
          </div>
        </aside>
      </div>

      {revealModalSecretId && (
        <ModalShell onClose={() => setRevealModalSecretId(null)}>
          <Card className="w-full max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-5 w-5 text-primary" />
                Credential reveal
              </CardTitle>
              <CardDescription className="text-zinc-400">
                This access event will be logged with your session identity.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {revealError && <Notice tone="error">{revealError}</Notice>}
              {revealedValue ? (
                <div className="space-y-4">
                  <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3 font-mono text-sm text-zinc-100">
                    <div className="flex items-center justify-between gap-3">
                      <span className="break-all">{revealedValue}</span>
                      <Button
                        onClick={() => navigator.clipboard.writeText(revealedValue)}
                        variant="ghost"
                        className="h-8 w-8 shrink-0 p-0"
                        title="Copy to clipboard"
                      >
                        <Clipboard className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button onClick={() => setRevealModalSecretId(null)} className="w-full bg-primary text-primary-foreground">
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleConfirmReveal} className="space-y-4">
                  <div className="flex gap-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>Your identity, timestamp, and browser context will be recorded.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Button type="button" variant="outline" onClick={() => setRevealModalSecretId(null)} className="border-zinc-700">
                      Cancel
                    </Button>
                    <Button type="submit" disabled={revealing} className="bg-primary text-primary-foreground">
                      {revealing ? "Revealing" : "Reveal"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </ModalShell>
      )}

      {paymentModalInvoice && (
        <ModalShell onClose={() => setPaymentModalInvoice(null)}>
          <Card className="w-full max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CreditCard className="h-5 w-5 text-primary" />
                Settle invoice
              </CardTitle>
              <CardDescription className="text-zinc-400">
                {paymentModalInvoice.description || "Outstanding portal invoice"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Amount due</p>
                <p className="mt-1 text-3xl font-semibold text-zinc-50">{formatMoney(paymentModalInvoice.amount)}</p>
              </div>
              {paymentSuccess ? (
                <Notice tone="success">
                  <span className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    Payment recorded.
                  </span>
                </Notice>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button type="button" variant="outline" onClick={() => setPaymentModalInvoice(null)} className="border-zinc-700">
                    Cancel
                  </Button>
                  <Button onClick={handlePayInvoice} disabled={paying} className="bg-primary text-primary-foreground">
                    {paying ? "Processing" : "Pay now"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </ModalShell>
      )}
    </main>
  );
}

function LogoLockup({ orgName, logoUrl, dark }: { orgName?: string; logoUrl?: string | null; dark: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-md ${dark ? "bg-zinc-900" : "bg-white"}`}>
        {logoUrl ? (
          <span
            aria-hidden="true"
            className="h-full w-full bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${logoUrl})` }}
          />
        ) : (
          <Building2 className={`h-5 w-5 ${dark ? "text-zinc-200" : "text-zinc-700"}`} />
        )}
      </div>
      <div>
        <p className={`text-sm font-semibold ${dark ? "text-zinc-100" : "text-zinc-900"}`}>{orgName || "Client Portal"}</p>
        <p className={`text-xs ${dark ? "text-zinc-500" : "text-zinc-500"}`}>Secure workspace</p>
      </div>
    </div>
  );
}

function MetricPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white/70 px-3 py-2">
      {icon}
      <span>{label}</span>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-md border border-zinc-800 bg-zinc-950/60 p-4">
      <div className="mb-3 flex items-center justify-between text-zinc-500">
        <span className="text-xs uppercase tracking-[0.16em]">{label}</span>
        {icon}
      </div>
      <p className="text-2xl font-semibold text-zinc-50">{value}</p>
    </div>
  );
}

function SectionHeader({ title, detail, icon }: { title: string; detail: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-400">
        {icon}
        {title}
      </h2>
      <span className="text-xs text-zinc-500">{detail}</span>
    </div>
  );
}

function MilestoneRow({
  milestone,
  username,
  onApprove,
}: {
  milestone: Milestone;
  username: string;
  onApprove: () => void;
}) {
  const approved = milestone.status === "approved";

  return (
    <Card className="border-zinc-800 bg-zinc-900/55">
      <CardContent className="p-4">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px] md:items-center">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={approved ? "Approved" : "Awaiting sign-off"} tone={approved ? "success" : "warning"} />
              <span className="text-xs text-zinc-500">{milestone.progress}% complete</span>
            </div>
            <div>
              <h3 className="truncate text-base font-semibold text-zinc-50">{milestone.title}</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-400">{milestone.description || "No description provided."}</p>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
              <div className="h-full rounded-full bg-primary" style={{ width: `${milestone.progress}%` }} />
            </div>
            {approved && (
              <p className="text-xs text-zinc-500">
                Signed by @{username}
                {milestone.approvalIp ? ` from ${milestone.approvalIp}` : ""}
              </p>
            )}
          </div>
          <Button
            onClick={onApprove}
            disabled={approved}
            className={approved ? "bg-zinc-800 text-zinc-400" : "bg-primary text-primary-foreground"}
          >
            {approved ? "Complete" : "Approve"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function InvoiceCard({ invoice, onPay }: { invoice: Invoice; onPay: () => void }) {
  const paid = invoice.status === "paid";

  return (
    <Card className="border-zinc-800 bg-zinc-900/55">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-zinc-50">{formatMoney(invoice.amount)}</p>
            <p className="mt-1 text-sm text-zinc-400">{invoice.description || "Client invoice"}</p>
          </div>
          <StatusBadge status={paid ? "Paid" : "Open"} tone={paid ? "success" : "warning"} />
        </div>
        {invoice.dueDate && <p className="text-xs text-zinc-500">Due {new Date(invoice.dueDate).toLocaleDateString()}</p>}
        {!paid && (
          <Button onClick={onPay} className="w-full bg-primary text-primary-foreground">
            Pay invoice
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function SecretCard({ secret, onReveal }: { secret: Secret; onReveal: () => void }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/55">
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-100">{secret.name}</p>
          <p className="truncate text-xs text-zinc-500">{secret.description || secret.value}</p>
        </div>
        <Button onClick={onReveal} variant="outline" className="h-9 border-zinc-700 text-zinc-200">
          <Eye className="mr-2 h-4 w-4" />
          Reveal
        </Button>
      </CardContent>
    </Card>
  );
}

function AuditTable({ logs }: { logs: AuditLog[] }) {
  if (logs.length === 0) {
    return <EmptyState title="No ledger entries" detail="Approvals, reveals, and payments will be recorded here." />;
  }

  return (
    <div className="overflow-hidden rounded-md border border-zinc-800">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-zinc-900 text-xs uppercase tracking-[0.16em] text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 font-medium text-zinc-200">{log.action}</td>
                <td className="px-4 py-3 text-zinc-400">{log.ipAddress || "System"}</td>
                <td className="px-4 py-3 text-zinc-400">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="max-w-sm truncate px-4 py-3 text-zinc-500">{formatLogDetails(log.details)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyState({ title, detail, compact = false }: { title: string; detail: string; compact?: boolean }) {
  return (
    <div className={`rounded-md border border-dashed border-zinc-800 bg-zinc-900/35 text-center ${compact ? "p-4" : "p-8"}`}>
      <p className="text-sm font-medium text-zinc-300">{title}</p>
      <p className="mt-1 text-sm text-zinc-500">{detail}</p>
    </div>
  );
}

function StatusBadge({ status, tone }: { status: string; tone: "success" | "warning" }) {
  const toneClass =
    tone === "success"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
      : "border-amber-500/20 bg-amber-500/10 text-amber-300";

  return <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${toneClass}`}>{status}</span>;
}

function Notice({ children, tone }: { children: React.ReactNode; tone: "error" | "success" }) {
  const toneClass =
    tone === "success"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
      : "border-red-500/20 bg-red-500/10 text-red-300";

  return <div className={`mb-4 rounded-md border p-3 text-sm ${toneClass}`}>{children}</div>;
}

function ModalShell({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div onMouseDown={(event) => event.stopPropagation()}>{children}</div>
    </div>
  );
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount / 100);
}

function formatLogDetails(details?: string | null) {
  if (!details) return "No details";

  try {
    const parsed = JSON.parse(details) as Record<string, string>;
    return parsed.revealedBy
      ? `Secret revealed by ${parsed.revealedBy}`
      : parsed.milestoneId
        ? "Milestone approved"
        : "Transaction complete";
  } catch {
    return details;
  }
}
