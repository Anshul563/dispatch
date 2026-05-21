"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { createStaffInvoice } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreditCard, Plus, Loader2, DollarSign, CheckCircle2, Clock } from "lucide-react";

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

  const statusBadge = (status: string) => {
    if (status === "paid") return <Badge className="bg-success/15 text-success border-success/20">Paid</Badge>;
    if (status === "void") return <Badge variant="secondary">Void</Badge>;
    return <Badge className="bg-warning/15 text-warning-foreground border-warning/20">Pending</Badge>;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-primary" />
            Invoicing & Billing
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create client invoices and track payment statuses. Clients pay directly from their white-label portal.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="h-9 gap-2">
          <Plus className="h-4 w-4" /> New Invoice
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Invoices", value: invoices.length, icon: CreditCard, color: "text-muted-foreground" },
          { label: "Revenue Collected", value: `$${(totalRevenue / 100).toFixed(2)}`, icon: CheckCircle2, color: "text-success" },
          { label: "Outstanding Balance", value: `$${(totalOutstanding / 100).toFixed(2)}`, icon: Clock, color: "text-warning" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className={`h-8 w-8 ${color} shrink-0`} />
              <div>
                <p className="text-xl font-black">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <Card className="text-center py-16">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <CreditCard className="h-10 w-10 text-muted" />
            <p className="text-sm">No invoices created yet. Issue your first invoice.</p>
          </div>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Paid</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">
                    <p>{inv.description || "—"}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">ID: {inv.id}</p>
                  </TableCell>
                  <TableCell className="font-bold">
                    ${(inv.amount / 100).toFixed(2)} <span className="text-xs text-muted-foreground font-normal">{inv.currency}</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell>{statusBadge(inv.status)}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {inv.paidAt ? new Date(inv.paidAt).toLocaleDateString() : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>Generate a new client invoice. They will see it in their portal and can pay directly.</DialogDescription>
          </DialogHeader>
          {createError && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">{createError}</div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="inv-amount">Amount (USD)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="inv-amount" type="number" step="0.01" placeholder="0.00" className="pl-8 font-mono" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="inv-desc">Description</Label>
              <Input id="inv-desc" placeholder="e.g. Website Design Phase 1" value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inv-due">Due Date <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="inv-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button type="submit" disabled={creating} onClick={handleCreate}>
              {creating ? "Generating..." : "Create Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
