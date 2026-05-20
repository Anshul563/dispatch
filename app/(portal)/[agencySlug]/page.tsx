"use client";

import React, { useState, useEffect, use } from "react";
import { authClient } from "@/lib/auth-client";
import { getPortalData, approvePortalMilestone, revealPortalSecret, payPortalInvoice, updatePortalUsername } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Building2, ShieldCheck, Mail, CheckCircle2, Lock, Eye, EyeOff, 
  CreditCard, Loader2, Sparkles, Clipboard, ShieldAlert, Check
} from "lucide-react";

export default function ClientPortal({ params }: { params: Promise<{ agencySlug: string }> }) {
  const { agencySlug } = use(params);

  // States
  const [loading, setLoading] = useState(true);
  const [authChecking, setAuthChecking] = useState(true);
  const [session, setSession] = useState<any>(null);
  
  // Dynamic portal configurations
  const [org, setOrg] = useState<any>(null);
  const [tenant, setTenant] = useState<any>(null);
  const [milestonesList, setMilestonesList] = useState<any[]>([]);
  const [invoicesList, setInvoicesList] = useState<any[]>([]);
  const [secretsList, setSecretsList] = useState<any[]>([]);
  const [auditLogsList, setAuditLogsList] = useState<any[]>([]);

  // Sign-in states
  const [emailInput, setEmailInput] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [authError, setAuthError] = useState("");

  // Setup username state
  const [newUsername, setNewUsername] = useState("");
  const [usernameLoading, setUsernameLoading] = useState(false);

  // Step-up secret reveal verification state
  const [revealModalSecretId, setRevealModalSecretId] = useState<string | null>(null);
  const [revealPasscode, setRevealPasscode] = useState("");
  const [revealError, setRevealError] = useState("");
  const [revealedValue, setRevealedValue] = useState("");
  const [revealing, setRevealing] = useState(false);

  // Stripe Simulation state
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<any | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Fetch initial portal data
  const loadPortalData = async () => {
    try {
      const data = await getPortalData(agencySlug);
      if (data.error) {
        setAuthError(data.error);
        return;
      }
      setOrg(data.organization);
      setTenant(data.tenantSettings);
      setMilestonesList(data.milestones || []);
      setInvoicesList(data.invoices || []);
      setSecretsList(data.secrets || []);
      setAuditLogsList(data.auditLogs || []);
      setSession(data.session);
    } catch (err) {
      console.error(err);
      setAuthError("Failed to resolve client portal payload.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, [agencySlug]);

  // Sign-in magic link action
  const handleMagicSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.magicLink({
        email: emailInput.trim(),
        callbackURL: window.location.href,
      });

      if (error) {
        setAuthError(error.message || "Could not dispatch login link.");
      } else {
        setMagicLinkSent(true);
      }
    } catch (err) {
      setAuthError("An unexpected system exception occurred.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Profile Username onboarding
  const handleUsernameSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    setUsernameLoading(true);

    try {
      await updatePortalUsername(session.user.id, newUsername.trim());
      await loadPortalData();
    } catch (err) {
      console.error(err);
      setAuthError("Could not claim username. Please try a different variant.");
    } finally {
      setUsernameLoading(false);
    }
  };

  // Milestone Approval action
  const handleApproveMilestone = async (milestoneId: string) => {
    try {
      // client-side extraction of simulated client properties
      const ip = "127.0.0.1"; 
      const ua = navigator.userAgent;

      await approvePortalMilestone(milestoneId, org.id, ip, ua);
      await loadPortalData();
    } catch (err) {
      console.error(err);
    }
  };

  // Step-up secret decrypt action
  const handleRequestReveal = (secretId: string) => {
    setRevealModalSecretId(secretId);
    setRevealPasscode("");
    setRevealError("");
    setRevealedValue("");
  };

  const handleConfirmReveal = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevealing(true);
    setRevealError("");

    try {
      const ip = "127.0.0.1";
      const ua = navigator.userAgent;

      const { decryptedValue } = await revealPortalSecret(revealModalSecretId!, org.id, ip, ua);
      setRevealedValue(decryptedValue);
      await loadPortalData(); // reload log events
    } catch (err: any) {
      setRevealError(err.message || "Verification authorization failed.");
    } finally {
      setRevealing(false);
    }
  };

  // Stripe checkout payment simulation
  const handlePayInvoice = async () => {
    if (!paymentModalInvoice) return;
    setPaying(true);
    setPaymentSuccess(false);

    try {
      const ip = "127.0.0.1";
      const ua = navigator.userAgent;

      await payPortalInvoice(paymentModalInvoice.id, org.id, ip, ua);
      setPaymentSuccess(true);
      setTimeout(async () => {
        setPaymentModalInvoice(null);
        await loadPortalData();
      }, 1500);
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-zinc-400">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-600 mb-4" />
        <span className="text-sm font-mono tracking-wider">Synchronizing secure client portal context...</span>
      </div>
    );
  }

  // LOGIN SCREEN (White-labeled)
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.8)_0%,rgba(9,9,11,1)_100%)]" />

        <Card className="relative z-10 w-full max-w-md border-border/40 bg-card/25 backdrop-blur-xl">
          <CardHeader className="space-y-1 text-center">
            {tenant?.logoUrl ? (
              <div className="flex justify-center pb-3">
                <img src={tenant.logoUrl} alt="Logo" className="h-10 w-auto object-contain" />
              </div>
            ) : (
              <div className="flex justify-center pb-2">
                <div className="rounded-xl bg-zinc-900/80 p-2.5 text-zinc-100 ring-1 ring-border/50">
                  <Building2 className="h-6 w-6" />
                </div>
              </div>
            )}
            <CardTitle className="text-2xl font-semibold tracking-tight text-zinc-100">
              {org?.name || "Client Gateway"}
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Enter your email to request a secure passwordless login token
            </CardDescription>
          </CardHeader>

          <CardContent>
            {authError && (
              <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-center text-xs text-red-400 animate-in fade-in-50 duration-200">
                ⚠️ {authError}
              </div>
            )}

            {magicLinkSent ? (
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-center text-sm text-emerald-400 animate-in fade-in-50 duration-300">
                ⚡ Login token sent! Check your inbox to sign in securely.
              </div>
            ) : (
              <form onSubmit={handleMagicSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="client-portal-email" className="text-zinc-300">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                    <Input
                      id="client-portal-email"
                      type="email"
                      placeholder="name@company.com"
                      className="pl-10 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 transition-all active:translate-y-px font-semibold uppercase tracking-wider text-xs h-10">
                  Request Passwordless Link
                </Button>
              </form>
            )}
          </CardContent>
          
          <CardFooter className="justify-center border-t border-border/20 py-4">
            <p className="text-xs text-zinc-500">
              Secure client authentication gateway
            </p>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // FIRST TIME LOGIN USERNAME ONBOARDING
  if (!session.user.username) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.8)_0%,rgba(9,9,11,1)_100%)]" />

        <Card className="relative z-10 w-full max-w-md border-border/40 bg-card/25 backdrop-blur-xl">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center pb-2">
              <div className="rounded-xl bg-zinc-900/80 p-2.5 text-zinc-100 ring-1 ring-border/50">
                <Sparkles className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-xl font-semibold tracking-tight text-zinc-100">
              Claim Your Portal Profile
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Select a unique username for system collaboration and mention tags.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleUsernameSetup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-username" className="text-zinc-300">Choose Username</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-zinc-500 font-mono">@</span>
                  <Input
                    id="new-username"
                    type="text"
                    placeholder="ansh_design"
                    className="pl-8 border-border bg-zinc-950/20 text-zinc-100 focus-visible:border-b-primary font-mono"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" disabled={usernameLoading} className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 transition-all active:translate-y-px font-semibold uppercase tracking-wider text-xs h-10">
                {usernameLoading ? "Registering Username..." : "Complete Profile Setup"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // AUTHENTICATED PORTAL VIEW
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-12 relative overflow-hidden">
      {/* Background glassmorphic radial layout */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(24,24,27,0.4)_0%,rgba(9,9,11,1)_100%)]" />

      {/* HEADER SECTION */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-border/20 pb-6 mb-8 gap-4">
        <div className="flex items-center gap-3">
          {tenant?.logoUrl ? (
            <img src={tenant.logoUrl} alt="Logo" className="h-10 w-auto object-contain" />
          ) : (
            <div className="rounded-xl bg-zinc-900/80 p-2 text-zinc-100 ring-1 ring-border/50">
              <Building2 className="h-5 w-5" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-100">{org?.name}</h1>
            <p className="text-xs text-zinc-400 font-mono">White-Label Partner Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-zinc-900/40 p-2 rounded-xl border border-border/20 backdrop-blur-md">
          <div className="text-right">
            <p className="text-xs text-zinc-400">Signed in as</p>
            <p className="text-sm font-semibold text-zinc-200">@{session.user.username}</p>
          </div>
          <Button onClick={handleSignOut} variant="outline" className="text-xs h-8 border-border/40 hover:bg-zinc-900">
            Sign Out
          </Button>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COL 1: MILESTONES / DELIVERABLES */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-200 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" /> Deliverables & Approval Milestones
          </h2>

          <div className="space-y-4">
            {milestonesList.length === 0 ? (
              <Card className="border-border/30 bg-card/10 p-6 text-center text-zinc-500 text-sm">
                No project deliverables have been initiated yet.
              </Card>
            ) : (
              milestonesList.map((ms) => (
                <Card key={ms.id} className="border-border/30 bg-card/20 backdrop-blur-md relative overflow-hidden transition-all hover:border-border/60">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base text-zinc-100">{ms.title}</CardTitle>
                        <CardDescription className="text-xs text-zinc-400 mt-1">{ms.description}</CardDescription>
                      </div>
                      <div>
                        {ms.status === "approved" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-400 border border-amber-500/20">
                            Awaiting Sign-off
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>Milestone Progress</span>
                        <span>{ms.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500" 
                          style={{ width: `${ms.progress}%` }} 
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-zinc-950/20 border-t border-border/20 px-6 py-3 flex justify-between items-center text-xs">
                    {ms.status === "approved" ? (
                      <div className="text-zinc-500 flex flex-wrap gap-x-2">
                        <span>Signed by @{session.user.username}</span>
                        <span>•</span>
                        <span>IP: {ms.approvalIp}</span>
                      </div>
                    ) : (
                      <>
                        <span className="text-zinc-500">Authorized client sign-off requested</span>
                        <Button 
                          onClick={() => handleApproveMilestone(ms.id)}
                          className="bg-primary text-primary-foreground hover:opacity-90 h-8 px-4 text-xs font-semibold"
                        >
                          Sign-Off Milestone
                        </Button>
                      </>
                    )}
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* COL 2: BILLING & VAULT SECRETS */}
        <div className="space-y-8">
          
          {/* SECURE VAULT */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-200 flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" /> Credentials & Secret Vault
            </h2>
            <Card className="border-border/30 bg-card/25 backdrop-blur-md">
              <CardContent className="p-4 space-y-3">
                {secretsList.length === 0 ? (
                  <p className="text-zinc-500 text-xs text-center py-4">No secure credentials uploaded.</p>
                ) : (
                  secretsList.map((sec) => (
                    <div key={sec.id} className="p-3 bg-zinc-950/40 rounded-xl border border-border/20 flex justify-between items-center gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-200 truncate">{sec.name}</p>
                        <p className="text-xs text-zinc-500 truncate">{sec.description}</p>
                      </div>
                      <Button 
                        onClick={() => handleRequestReveal(sec.id)}
                        variant="outline" 
                        className="h-8 px-3 border-border/40 hover:bg-zinc-900 text-xs text-zinc-300"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1.5" /> Reveal
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* BILLING MODULE */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-200 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" /> Outstanding Payments
            </h2>
            <div className="space-y-3">
              {invoicesList.length === 0 ? (
                <Card className="border-border/30 bg-card/25 p-6 text-center text-zinc-500 text-xs">
                  No invoices are currently listed.
                </Card>
              ) : (
                invoicesList.map((inv) => (
                  <Card key={inv.id} className="border-border/30 bg-card/25 backdrop-blur-md">
                    <CardContent className="p-4 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-zinc-100">${(inv.amount / 100).toFixed(2)} {inv.currency}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">{inv.description}</p>
                        {inv.dueDate && (
                          <p className="text-[10px] text-zinc-500 mt-1">Due: {new Date(inv.dueDate).toLocaleDateString()}</p>
                        )}
                      </div>
                      <div>
                        {inv.status === "paid" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
                            Paid
                          </span>
                        ) : (
                          <Button 
                            onClick={() => {
                              setPaymentModalInvoice(inv);
                              setPaymentSuccess(false);
                            }}
                            className="bg-zinc-100 text-zinc-950 hover:bg-zinc-200 h-8 px-3 text-xs font-semibold"
                          >
                            Pay
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* IMMUTABLE AUDIT LOG */}
      <div className="relative z-10 mt-12 border-t border-border/20 pt-8">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-200 mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" /> Platform Security Ledger (Audit Trails)
        </h2>
        <Card className="border-border/30 bg-zinc-900/15 backdrop-blur-md">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono text-zinc-400">
                <thead className="bg-zinc-950/40 text-zinc-300 border-b border-border/20">
                  <tr>
                    <th className="p-3">Event Action</th>
                    <th className="p-3">IP Address</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Audit Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {auditLogsList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-zinc-600">No cryptographic ledger entries yet.</td>
                    </tr>
                  ) : (
                    auditLogsList.map((log) => {
                      const detailsObj = JSON.parse(log.details || "{}");
                      return (
                        <tr key={log.id} className="hover:bg-zinc-900/20">
                          <td className="p-3 text-zinc-200 font-semibold">{log.action}</td>
                          <td className="p-3 text-zinc-400">{log.ipAddress || "System"}</td>
                          <td className="p-3">{new Date(log.createdAt).toLocaleString()}</td>
                          <td className="p-3 text-zinc-500 max-w-xs truncate" title={log.details}>
                            {detailsObj.revealedBy ? `Secret revealed by ${detailsObj.revealedBy}` : detailsObj.milestoneId ? `Milestone Sign-off approved` : `Transaction complete`}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* GHOST BRANDING STRATEGY FOOTER */}
      <div className="relative z-10 text-center mt-16 pb-4">
        <p className="text-[10px] text-zinc-600 tracking-wider">
          Powered securely by <span className="font-semibold text-zinc-500">Dispatch White-Label Portal Network</span>
        </p>
      </div>

      {/* STEP-UP VAULT REVEAL MODAL */}
      {revealModalSecretId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md border-border/40 bg-zinc-900 text-zinc-100 ring-1 ring-border/50">
            <CardHeader className="text-center">
              <div className="mx-auto rounded-xl bg-zinc-950 p-2 text-zinc-100 ring-1 ring-border/30 w-fit mb-2">
                <Lock className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg font-bold">Step-Up Auth Clearance</CardTitle>
              <CardDescription className="text-xs text-zinc-400 mt-1">
                You are accessing restricted credentials. Press the authorization button to log this action in the ledger and display plain text.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {revealError && (
                <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400 text-center">
                  {revealError}
                </div>
              )}

              {revealedValue ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-zinc-400">Decrypted Credential Secret Value</Label>
                    <div className="p-3 bg-zinc-950 rounded-lg border border-border/30 font-mono text-sm break-all select-all flex justify-between items-center">
                      <span>{revealedValue}</span>
                      <Button 
                        onClick={() => navigator.clipboard.writeText(revealedValue)}
                        variant="ghost" 
                        className="h-6 w-6 p-0 hover:bg-zinc-900"
                        title="Copy to clipboard"
                      >
                        <Clipboard className="h-3.5 w-3.5 text-zinc-400" />
                      </Button>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setRevealModalSecretId(null)}
                    className="w-full bg-zinc-100 text-zinc-950 hover:bg-zinc-200 h-10 text-xs font-semibold"
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleConfirmReveal} className="space-y-4">
                  <div className="rounded-lg border border-yellow-500/10 bg-yellow-500/5 p-3 flex gap-2.5 items-start text-left text-xs text-yellow-500/80 leading-normal">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>Warning: This reveal will log your current identity, timestamp, and IP address in the immutable system ledger.</span>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <Button 
                      type="button" 
                      onClick={() => setRevealModalSecretId(null)}
                      variant="outline" 
                      className="w-1/2 border-border/40 hover:bg-zinc-950 text-xs"
                    >
                      Cancel Access
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={revealing} 
                      className="w-1/2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-xs font-semibold h-10"
                    >
                      {revealing ? "Decrypting..." : "Authorize Reveal"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* STRIPE PAYMENT SIMULATION MODAL */}
      {paymentModalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md border-border/40 bg-zinc-900 text-zinc-100 ring-1 ring-border/50">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto rounded-full bg-zinc-950 p-2.5 text-zinc-100 ring-1 ring-border/30 w-fit mb-2">
                <CreditCard className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg font-bold">Stripe Payment Gateway</CardTitle>
              <CardDescription className="text-xs text-zinc-400 mt-1">
                Settling invoice: <span className="font-semibold text-zinc-200">{paymentModalInvoice.description}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-zinc-950/60 rounded-xl border border-border/10 text-center">
                <p className="text-xs text-zinc-500">Amount Due</p>
                <p className="text-2xl font-black text-zinc-100 mt-1">
                  ${(paymentModalInvoice.amount / 100).toFixed(2)} {paymentModalInvoice.currency}
                </p>
              </div>

              {paymentSuccess ? (
                <div className="p-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-center text-sm text-emerald-400 flex flex-col items-center gap-2 animate-in zoom-in-95 duration-300">
                  <Check className="h-6 w-6 p-1 rounded-full bg-emerald-500 text-zinc-950 font-bold" />
                  <span>Stripe Transaction Approved & Synced!</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-zinc-400">Secure Payment Details</Label>
                    <div className="p-3 bg-zinc-950 rounded-lg border border-border/30 text-xs font-mono text-zinc-400 flex items-center justify-between">
                      <span>Simulated Visa •••• 4242</span>
                      <span className="text-[10px] text-zinc-600 bg-zinc-900 px-2 py-0.5 rounded">DEMO MODE</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => setPaymentModalInvoice(null)} 
                      variant="outline" 
                      className="w-1/2 border-border/40 hover:bg-zinc-950 text-xs"
                      disabled={paying}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handlePayInvoice}
                      disabled={paying}
                      className="w-1/2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-xs font-semibold h-10 flex items-center justify-center"
                    >
                      {paying ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        `Authorize Payment`
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}
