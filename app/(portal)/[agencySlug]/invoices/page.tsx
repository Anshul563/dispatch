"use client"

import { usePortal, SectionHeader, InvoiceCard } from "@/lib/portal-context"
import { CreditCard } from "lucide-react"

export default function InvoicesPage() {
  const { portal, setPaymentModalInvoice } = usePortal()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <p className="mt-1 text-muted-foreground">View and settle outstanding invoices.</p>
      </div>

      <SectionHeader title="Billing" detail={`${portal.invoices.length} total`} icon={<CreditCard className="h-4 w-4" />} />

      {portal.invoices.length === 0 ? (
        <div className="rounded-md border border-border bg-card p-6 text-center text-sm text-muted-foreground">No invoices yet.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {portal.invoices.map((inv) => (
            <InvoiceCard key={inv.id} invoice={inv} onPay={() => setPaymentModalInvoice(inv)} />
          ))}
        </div>
      )}
    </div>
  )
}
