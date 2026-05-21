"use client"

import { usePortal, SectionHeader, AuditTable } from "@/lib/portal-context"
import { ShieldCheck } from "lucide-react"

export default function AuditPage() {
  const { portal } = usePortal()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Audit Log</h1>
        <p className="mt-1 text-muted-foreground">Immutable record of approvals, reveals, and payments.</p>
      </div>

      <SectionHeader title="Ledger" detail={`${portal.auditLogs.length} entries`} icon={<ShieldCheck className="h-4 w-4" />} />

      <AuditTable logs={portal.auditLogs} />
    </div>
  )
}
