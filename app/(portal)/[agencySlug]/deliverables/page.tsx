"use client"

import { usePortal, SectionHeader, MilestoneRow } from "@/lib/portal-context"
import { FileCheck2 } from "lucide-react"

export default function DeliverablesPage() {
  const { portal, currentUser, handleApproveMilestone } = usePortal()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Deliverables</h1>
        <p className="mt-1 text-muted-foreground">Review and approve milestones for this workspace.</p>
      </div>

      <SectionHeader title="Milestones" detail={`${portal.milestones.length} total`} icon={<FileCheck2 className="h-4 w-4" />} />

      {portal.milestones.length === 0 ? (
        <div className="rounded-md border border-border bg-card p-6 text-center text-sm text-muted-foreground">No milestones yet.</div>
      ) : (
        <div className="grid gap-4">
          {portal.milestones.map((m) => (
            <MilestoneRow key={m.id} milestone={m} username={currentUser?.username || ""} onApprove={() => handleApproveMilestone(m.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
