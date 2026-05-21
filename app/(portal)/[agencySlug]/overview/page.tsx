"use client"

import { usePortal, Stat, SectionHeader, MilestoneRow, InvoiceCard } from "@/lib/portal-context"
import { CreditCard, FileCheck2, KeyRound, ShieldCheck } from "lucide-react"
import Link from "next/link"

export default function PortalOverviewPage() {
  const { portal, currentUser, approvedMilestones, openInvoiceTotal, pendingMilestones, handleApproveMilestone, setPaymentModalInvoice } = usePortal()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Welcome back, {currentUser?.username}</h1>
        <p className="mt-1 text-muted-foreground">Here is the current status of your workspace.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Milestones" value={`${approvedMilestones} / ${portal.milestones.length}`} icon={<FileCheck2 className="h-4 w-4" />} />
        <Stat label="Pending" value={`${pendingMilestones}`} icon={<ShieldCheck className="h-4 w-4" />} />
        <Stat label="Open balance" value={`$${openInvoiceTotal}`} icon={<CreditCard className="h-4 w-4" />} />
        <Stat label="Vault items" value={`${portal.secrets.length}`} icon={<KeyRound className="h-4 w-4" />} />
      </div>

      <div className="space-y-4">
        <SectionHeader title="Deliverables" detail={`${portal.milestones.length} total`} icon={<FileCheck2 className="h-4 w-4" />} />
        {portal.milestones.length === 0 ? (
          <div className="rounded-md border border-border bg-card p-6 text-center text-sm text-muted-foreground">No milestones yet.</div>
        ) : (
          <div className="grid gap-4">
            {portal.milestones.slice(0, 3).map((m) => (
              <MilestoneRow key={m.id} milestone={m} username={currentUser?.username || ""} onApprove={() => handleApproveMilestone(m.id)} />
            ))}
          </div>
        )}
        {portal.milestones.length > 3 && portal.org && (
          <Link href={`/${portal.org.slug}/deliverables`} className="text-sm text-primary hover:underline">View all deliverables</Link>
        )}
      </div>

      <div className="space-y-4">
        <SectionHeader title="Invoices" detail={`${portal.invoices.length} total`} icon={<CreditCard className="h-4 w-4" />} />
        {portal.invoices.length === 0 ? (
          <div className="rounded-md border border-border bg-card p-6 text-center text-sm text-muted-foreground">No invoices yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {portal.invoices.slice(0, 4).map((inv) => (
              <InvoiceCard key={inv.id} invoice={inv} onPay={() => setPaymentModalInvoice(inv)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
