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

  // 2. Fetch the workspace scope with total members via Drizzle relation mapping
  const currentOrg = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.id, activeOrgId),
    with: {
      members: true,
      invitations: true,
    },
  });

  // Simple conditional logic checking if user profile has standard dashboard rights
  const userRole = currentOrg?.members.find(m => m.userId === session.user.id)?.role || "member";
  const isClient = userRole === "client";

  return (
    <div className="space-y-8 text-zinc-100">
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-zinc-100">
            Welcome back, {session.user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-zinc-400">
            {isClient 
              ? `Reviewing deliverables inside ${currentOrg?.name}` 
              : `Managing active pipelines for ${currentOrg?.name}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button size="sm" className="bg-primary text-primary-foreground font-medium transition-all shadow-sm">
            {isClient ? "Open Support Ticket" : "New Active Milestone"}
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* METRIC GRID */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/40 bg-card/25 backdrop-blur-md hover:border-border/85 transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Active Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">4</div>
            <p className="text-xs text-zinc-500 mt-1">2 nearing complete sign-off</p>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/25 backdrop-blur-md hover:border-border/85 transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Secret Vault Keys</CardTitle>
            <KeyRound className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">12</div>
            <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1 font-medium">
              <Activity className="h-3 w-3" /> Step-Up Auth Enforced
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/25 backdrop-blur-md hover:border-border/85 transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Open Invoices</CardTitle>
            <FileText className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">{isClient ? "1 Pending" : "$14,200"}</div>
            <p className="text-xs text-zinc-500 mt-1">{isClient ? "Due in 4 days" : "Across 3 active accounts"}</p>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/25 backdrop-blur-md hover:border-border/85 transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Workspace Node Users</CardTitle>
            <UserCheck className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">
              {currentOrg ? currentOrg.members.length + currentOrg.invitations.filter(i => i.status === "pending").length : 0}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {currentOrg?.invitations.filter(i => i.status === "pending").length} invitations pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CORE WORKSPACE VIEWS */}
      <div className="grid gap-6 md:grid-cols-7">
        {/* MILESTONE MONITOR */}
        <Card className="md:col-span-4 border-border/40 bg-card/15 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-zinc-200">Current Sprint Progress</CardTitle>
            <CardDescription className="text-zinc-400">Core milestone delivery status tracking</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-300">Phase 2: Next.js Frontend Composition</span>
                <span className="text-xs text-zinc-400 font-mono">80%</span>
              </div>
              <Progress value={80} className="h-2 bg-zinc-950/40" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-300">Phase 3: Database Relation Mapping & API Layer</span>
                <span className="text-xs text-zinc-400 font-mono">45%</span>
              </div>
              <Progress value={45} className="h-2 bg-zinc-950/40" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-300">Phase 4: Client End-User Acceptance Testing</span>
                <span className="text-xs text-zinc-500 font-mono">0%</span>
              </div>
              <Progress value={0} className="h-2 bg-zinc-950/40" />
            </div>
          </CardContent>
        </Card>

        {/* RECENT SECURITY LOGS AUDIT */}
        <Card className="md:col-span-3 border-border/40 bg-card/15 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-zinc-200">Workspace Logs</CardTitle>
            <CardDescription className="text-zinc-400">Immutable operations log context</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 border-b border-border/20 pb-3">
                <Clock className="mt-0.5 h-4 w-4 text-zinc-500 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-zinc-300">Tenant brand tokens modified</p>
                  <p className="text-[10px] text-zinc-500 font-mono">Admin Session Key Override • Just Now</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 border-b border-border/20 pb-3">
                <UserCheck className="mt-0.5 h-4 w-4 text-emerald-500 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-zinc-300">Client Invitation Accepted</p>
                  <p className="text-[10px] text-zinc-500 font-mono">client@partnerdomain.com • 2h ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <KeyRound className="mt-0.5 h-4 w-4 text-amber-500 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-zinc-300">Vault access challenge verified</p>
                  <p className="text-[10px] text-zinc-500 font-mono">Step-Up MFA Pulse Validated • 1d ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
