"use client"

import { usePortal, SectionHeader, SecretCard } from "@/lib/portal-context"
import { KeyRound } from "lucide-react"

export default function VaultPage() {
  const { portal, handleRequestReveal } = usePortal()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Vault</h1>
        <p className="mt-1 text-muted-foreground">Securely stored credentials and access tokens.</p>
      </div>

      <SectionHeader title="Secrets" detail={`${portal.secrets.length} items`} icon={<KeyRound className="h-4 w-4" />} />

      {portal.secrets.length === 0 ? (
        <div className="rounded-md border border-border bg-card p-6 text-center text-sm text-muted-foreground">No vault items yet.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {portal.secrets.map((s) => (
            <SecretCard key={s.id} secret={s} onReveal={() => handleRequestReveal(s.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
