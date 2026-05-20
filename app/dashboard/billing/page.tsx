"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { createStaffInvoice } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Plus, Loader2, X, DollarSign, CheckCircle2, Clock } from "lucide-react";

interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  dueDate: string | null;
  paidAt: string | null;
  stripeInvoiceId: string | null;
  createdAt: string;
}

export default function BillingPage() {
  const [orgId, setOrgId] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [amountStr, setAmountStr] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const sessionData = await authClient.getSession();
      const activeOrgId = (sessionData?.data?.session as any)?.activeOrganizationId;
      if (!activeOrgId) return;
      setOrgId(activeOrgId);

      const res = await fetch(`/api/invoices?orgId=${activeOrgId}`);
      if (res.ok) {
        const data = await res.json();
        setInvoices(data.invoices || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInvoices(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    setCreating(true);
    setCreateError("");

    try {
      const amountCents = Math.round(parseFloat(amountStr) * 100);
      if (isNaN(amountCents) || amountCents <= 0) {
        setCreateError("Please enter a valid invoice amount.");
        setCreating(false);
        return;
      }
      const due = dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      await createStaffInvoice(orgId, amountCents, description.trim(), due);
      setAmountStr(""); setDescription(""); setDueDate("");
      setShowCreateModal(false);
      await fetchInvoices();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create invoice.");
    } finally {
      setCreating(false);
    }
  };

  const totalRevenue = invoices.filter(i => i.status === "paid").reduce((sum, i) => sum + i.amount, 0);
  const totalOutstanding = invoices.filter(i => i.status === "pending").reduce((sum, i) => sum + i.amount, 0);

  const statusColor = (status: string) => {
    if (status === "paid") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (status === "void") return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
    return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-primary" />
            Invoicing & Billing
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Create client invoices and track payment statuses. Clients pay directly from their white-label portal.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-primary text-primary-foreground hover:opacity-90 h-9 gap-2">
          <Plus className="h-4 w-4" /> New Invoice
        </Button>
      </div>

      {/* Revenue Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Invoices", value: invoices.length, icon: CreditCard, color: "text-zinc-400", prefix: "" },
          { label: "Revenue Collected", value: `$${(totalRevenue / 100).toFixed(2)}`, icon: CheckCircle2, color: "text-emerald-400", prefix: "" },
          { label: "Outstanding Balance", value: `$${(totalOutstanding / 100).toFixed(2)}`, icon: Clock, color: "text-amber-400", prefix: "" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="border-border/30 bg-card/20 backdrop-blur-md">
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className={`h-8 w-8 ${color} shrink-0`} />
              <div>
                <p className="text-xl font-black text-zinc-100">{value}</p>
                <p className="text-xs text-zinc-500">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-zinc-500">
          <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <Card className="border-border/30 bg-card/10 text-center py-16">
          <div className="flex flex-col items-center gap-3 text-zinc-500">
            <CreditCard className="h-10 w-10 text-zinc-700" />
            <p className="text-sm">No invoices created yet. Issue your first invoice.</p>
          </div>
        </Card>
      ) : (
        <Card className="border-border/30 bg-card/15 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-950/50 border-b border-border/20">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Description</th>
                <th className="px-5 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Amount</th>
                <th className="px-5 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Due Date</th>
                <th className="px-5 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-zinc-900/20 transition-colors">
                  <td className="px-5 py-4">
                    <p className="text-zinc-200 font-medium">{inv.description || "—"}</p>
                    <p className="text-[10px] text-zinc-600 font-mono">ID: {inv.id}</p>
                  </td>
                  <td className="px-5 py-4 font-bold text-zinc-100">
                    ${(inv.amount / 100).toFixed(2)} <span className="text-xs text-zinc-500 font-normal">{inv.currency}</span>
                  </td>
                  <td className="px-5 py-4 text-zinc-400 text-xs">
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium border ${statusColor(inv.status)}`}>
                      {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-zinc-500 text-xs">
                    {inv.paidAt ? new Date(inv.paidAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg border-border/40 bg-zinc-900 text-zinc-100 ring-1 ring-border/50">
            <CardHeader className="flex flex-row items-start justify-between pb-4">
              <div>
                <CardTitle className="text-lg font-bold">Create Invoice</CardTitle>
                <CardDescription className="text-xs text-zinc-400 mt-1">Generate a new client invoice. They will see it in their portal and can pay directly.</CardDescription>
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
                  <Label htmlFor="inv-amount" className="text-zinc-300">Amount (USD)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                    <Input id="inv-amount" type="number" step="0.01" placeholder="0.00" className="pl-8 border-border bg-zinc-950/20 text-zinc-100 font-mono" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inv-desc" className="text-zinc-300">Description</Label>
                  <Input id="inv-desc" placeholder="e.g. Website Design Phase 1" className="border-border bg-zinc-950/20 text-zinc-100" value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inv-due" className="text-zinc-300">Due Date <span className="text-zinc-600">(optional)</span></Label>
                  <Input id="inv-due" type="date" className="border-border bg-zinc-950/20 text-zinc-100" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" onClick={() => setShowCreateModal(false)} variant="outline" className="w-1/2 border-border/40 hover:bg-zinc-950 text-xs">Cancel</Button>
                  <Button type="submit" disabled={creating} className="w-1/2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-xs font-semibold h-10">
                    {creating ? "Generating Invoice..." : "Create Invoice"}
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
