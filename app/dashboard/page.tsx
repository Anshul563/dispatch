import { db } from "@/db"
import { getDashboardSession } from "@/lib/dashboard-session"
import { milestones, invoices, vaultSecrets, auditLogs, team } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  FolderKanban,
  KeyRound,
  FileText,
  ArrowUpRight,
  Activity,
  UserCheck,
} from "lucide-react"
import Link from "next/link"

export default async function DashboardOverviewPage() {
  const { session, activeOrgId } = await getDashboardSession()

  if (!activeOrgId) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        No organization selected. Create or join one to continue.
      </div>
    )
  }

  const currentOrg = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.id, activeOrgId),
    with: {
      members: true,
      invitations: true,
    },
  })

  const userRole = currentOrg?.members.find((m) => m.userId === session.user.id)?.role || "member"
  const isClient = userRole === "client"

  const [milestoneRows, invoiceRows, secretRows, auditRows, teamRows] = await Promise.all([
    db.select().from(milestones).where(eq(milestones.organizationId, activeOrgId)).orderBy(desc(milestones.createdAt)).limit(5),
    db.select().from(invoices).where(eq(invoices.organizationId, activeOrgId)).orderBy(desc(invoices.createdAt)).limit(5),
    db.select().from(vaultSecrets).where(eq(vaultSecrets.organizationId, activeOrgId)).orderBy(desc(vaultSecrets.createdAt)).limit(5),
    db.select().from(auditLogs).where(eq(auditLogs.organizationId, activeOrgId)).orderBy(desc(auditLogs.createdAt)).limit(5),
    db.select().from(team).where(eq(team.organizationId, activeOrgId)),
  ])

  const totalMilestones = milestoneRows.length
  const approvedMilestones = milestoneRows.filter((m) => m.status === "approved").length
  const pendingMilestones = totalMilestones - approvedMilestones
  const totalInvoices = invoiceRows.length
  const paidInvoices = invoiceRows.filter((i) => i.status === "paid")
  const pendingInvoices = invoiceRows.filter((i) => i.status === "pending")
  const totalRevenue = paidInvoices.reduce((sum, i) => sum + i.amount, 0)
  const totalOutstanding = pendingInvoices.reduce((sum, i) => sum + i.amount, 0)
  const totalSecrets = secretRows.length
  const totalTeams = teamRows.length
  const totalMembers = currentOrg?.members.length || 0
  const pendingInvitations = currentOrg?.invitations.filter((i) => i.status === "pending").length || 0

  function formatMoney(cents: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Welcome back, {session.user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isClient
              ? `Reviewing deliverables inside ${currentOrg?.name}`
              : `Managing active pipelines for ${currentOrg?.name}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href={isClient ? "/dashboard/milestones" : "/dashboard/milestones"}>
            <Button size="sm">
              {isClient ? "View Deliverables" : "New Milestone"}
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Milestones</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMilestones}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {approvedMilestones} approved, {pendingMilestones} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Vault Secrets</CardTitle>
            <KeyRound className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSecrets}</div>
            <p className="text-xs text-muted-foreground mt-1">Encrypted at rest</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatMoney(totalOutstanding)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalInvoices} total · {paidInvoices.length} paid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Members</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMembers + pendingInvitations}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalMembers} active · {pendingInvitations} invited
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Milestones</CardTitle>
            <CardDescription>Latest deliverables and their current status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {milestoneRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">No milestones yet.</p>
            ) : (
              milestoneRows.map((m) => (
                <div key={m.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{m.title}</span>
                    <Badge variant={m.status === "approved" ? "default" : "secondary"} className={m.status === "approved" ? "bg-success/15 text-success hover:bg-success/20" : "bg-warning/15 text-warning-foreground hover:bg-warning/20"}>
                      {m.status === "approved" ? "Approved" : "Pending"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={m.progress} className="h-1.5 flex-1" />
                    <span className="text-xs text-muted-foreground font-mono w-8 text-right">{m.progress}%</span>
                  </div>
                </div>
              ))
            )}
            {milestoneRows.length > 0 && (
              <Link href="/dashboard/milestones" className="text-sm text-primary hover:underline">View all milestones</Link>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
            <CardDescription>Latest audit log entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {auditRows.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity yet.</p>
              ) : (
                auditRows.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                    <Activity className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-medium">{log.action}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {log.ipAddress || "System"} · {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {invoiceRows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">Recent Invoices</CardTitle>
              <CardDescription>Latest billing activity</CardDescription>
            </div>
            <Link href="/dashboard/billing">
              <Button variant="outline" size="sm">View all</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {invoiceRows.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between rounded-lg border bg-muted p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{inv.description || "Invoice"}</p>
                    <p className="text-xs text-muted-foreground">
                      {inv.dueDate ? `Due ${new Date(inv.dueDate).toLocaleDateString()}` : "No due date"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-sm font-semibold">{formatMoney(inv.amount)}</span>
                    <Badge variant={inv.status === "paid" ? "default" : inv.status === "void" ? "secondary" : "outline"} className={inv.status === "paid" ? "bg-success/15 text-success hover:bg-success/20" : inv.status === "pending" ? "bg-warning/15 text-warning-foreground hover:bg-warning/20" : ""}>
                      {inv.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
