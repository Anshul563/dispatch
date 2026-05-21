import React from "react";
import { db } from "@/db";
import { getDashboardSession } from "@/lib/dashboard-session";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  FolderKanban,
  KeyRound,
  FileText,
  ArrowUpRight,
  Activity,
  Clock,
  UserCheck
} from "lucide-react";

export default async function DashboardOverviewPage() {
  const { session, activeOrgId } = await getDashboardSession();

  const currentOrg = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.id, activeOrgId),
    with: {
      members: true,
      invitations: true,
    },
  });

  const userRole = currentOrg?.members.find(m => m.userId === session.user.id)?.role || "member";
  const isClient = userRole === "client";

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
          <Button size="sm">
            {isClient ? "Open Support Ticket" : "New Active Milestone"}
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:bg-accent/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground mt-1">2 nearing complete sign-off</p>
          </CardContent>
        </Card>

        <Card className="hover:bg-accent/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Secret Vault Keys</CardTitle>
            <KeyRound className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-success mt-1 flex items-center gap-1 font-medium">
              <Activity className="h-3 w-3" /> Step-Up Auth Enforced
            </p>
          </CardContent>
        </Card>

        <Card className="hover:bg-accent/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Open Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isClient ? "1 Pending" : "$14,200"}</div>
            <p className="text-xs text-muted-foreground mt-1">{isClient ? "Due in 4 days" : "Across 3 active accounts"}</p>
          </CardContent>
        </Card>

        <Card className="hover:bg-accent/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Workspace Node Users</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currentOrg ? currentOrg.members.length + currentOrg.invitations.filter(i => i.status === "pending").length : 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentOrg?.invitations.filter(i => i.status === "pending").length} invitations pending
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Current Sprint Progress</CardTitle>
            <CardDescription>Core milestone delivery status tracking</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Phase 2: Next.js Frontend Composition</span>
                <span className="text-xs text-muted-foreground font-mono">80%</span>
              </div>
              <Progress value={80} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Phase 3: Database Relation Mapping & API Layer</span>
                <span className="text-xs text-muted-foreground font-mono">45%</span>
              </div>
              <Progress value={45} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Phase 4: Client End-User Acceptance Testing</span>
                <span className="text-xs text-muted-foreground font-mono">0%</span>
              </div>
              <Progress value={0} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Workspace Logs</CardTitle>
            <CardDescription>Immutable operations log context</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 border-b border-border pb-3">
                <Clock className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium">Tenant brand tokens modified</p>
                  <p className="text-[10px] text-muted-foreground font-mono">Admin Session Key Override • Just Now</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-b border-border pb-3">
                <UserCheck className="mt-0.5 h-4 w-4 text-success shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium">Client Invitation Accepted</p>
                  <p className="text-[10px] text-muted-foreground font-mono">client@partnerdomain.com • 2h ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <KeyRound className="mt-0.5 h-4 w-4 text-warning shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium">Vault access challenge verified</p>
                  <p className="text-[10px] text-muted-foreground font-mono">Step-Up MFA Pulse Validated • 1d ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
