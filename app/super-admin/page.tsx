"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { getSuperAdminData, toggleTenantSuspension } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  ShieldAlert, Users, Building2, CheckCircle2, ScrollText,
  Ban, Play, Loader2, Activity, Globe, UserCheck
} from "lucide-react";

interface OrgEntry {
  id: string;
  name: string;
  slug: string;
  members: { user: { id: string; name: string; email: string; banned: boolean | null } }[];
  tenantSettings?: { primaryHex?: string; logoUrl?: string } | null;
}

interface SuperAdminData {
  organizations: OrgEntry[];
  totalUsersCount: number;
  totalMilestonesCount: number;
  totalLogsCount: number;
  session: any;
}

export default function SuperAdminPage() {
  const [data, setData] = useState<SuperAdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingOrgId, setTogglingOrgId] = useState<string | null>(null);
  const [impersonating, setImpersonating] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await getSuperAdminData();
      setData(result as SuperAdminData);
    } catch (err: any) {
      setError(err.message || "Access denied.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleToggleSuspension = async (orgId: string, currentlySuspended: boolean) => {
    setTogglingOrgId(orgId);
    try {
      await toggleTenantSuspension(orgId, !currentlySuspended);
      await loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTogglingOrgId(null);
    }
  };

  const handleImpersonate = async (userId: string) => {
    setImpersonating(userId);
    try {
      await authClient.admin.impersonateUser({ userId });
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Impersonation failed.");
      setImpersonating(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-zinc-500">
        <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading platform command center...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto mt-16">
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
          <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
          <p className="text-red-300 font-semibold">{error}</p>
          <p className="text-red-400/60 text-sm mt-1">This area is restricted to platform administrators only.</p>
        </div>
      </div>
    );
  }

  const allMembersBanned = (org: OrgEntry) => org.members.every(m => m.user.banned);

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-3">
          <ShieldAlert className="h-6 w-6 text-primary" />
          Global Super-Admin Control Center
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Platform-wide tenant analytics, impersonation sandbox, and organization access controls.
        </p>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-xs text-red-400">
          <Activity className="h-3.5 w-3.5" /> Admin session active as: {data?.session?.user?.email}
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Organizations", value: data?.organizations.length ?? 0, icon: Building2, color: "text-blue-400" },
          { label: "Total Users", value: data?.totalUsersCount ?? 0, icon: Users, color: "text-purple-400" },
          { label: "Total Milestones", value: data?.totalMilestonesCount ?? 0, icon: CheckCircle2, color: "text-emerald-400" },
          { label: "Audit Log Events", value: data?.totalLogsCount ?? 0, icon: ScrollText, color: "text-zinc-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="border-border/30 bg-card/20 backdrop-blur-md">
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className={`h-8 w-8 ${color} shrink-0`} />
              <div>
                <p className="text-2xl font-black text-zinc-100">{value}</p>
                <p className="text-xs text-zinc-500">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tenant Management Table */}
      <div>
        <h2 className="text-lg font-semibold text-zinc-200 mb-4 flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" /> Registered Tenants & Organizations
        </h2>

        {data?.organizations.length === 0 ? (
          <Card className="border-border/30 bg-card/10 text-center py-12">
            <div className="flex flex-col items-center gap-3 text-zinc-500">
              <Building2 className="h-10 w-10 text-zinc-700" />
              <p className="text-sm">No organizations registered on this platform yet.</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {data?.organizations.map((org) => {
              const isSuspended = allMembersBanned(org);
              const memberCount = org.members.length;
              return (
                <Card key={org.id} className={`border-border/30 bg-card/20 backdrop-blur-md transition-all ${isSuspended ? "border-red-500/20 bg-red-500/5" : "hover:border-border/60"}`}>
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                      {/* Org Info */}
                      <div className="flex items-center gap-3 min-w-0">
                        {org.tenantSettings?.logoUrl ? (
                          <img src={org.tenantSettings.logoUrl} alt={org.name} className="h-10 w-10 rounded-lg object-cover border border-border/30" />
                        ) : (
                          <div
                            className="h-10 w-10 rounded-lg border border-border/30 flex items-center justify-center"
                            style={{ backgroundColor: org.tenantSettings?.primaryHex || "#18181b" }}
                          >
                            <Building2 className="h-5 w-5 text-white/60" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-zinc-100 truncate">{org.name}</p>
                            {isSuspended && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-400 border border-red-500/20">
                                <Ban className="h-2.5 w-2.5" /> Suspended
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-xs text-zinc-500 font-mono">{org.slug}.dispatch.com</p>
                            <span className="text-zinc-700">•</span>
                            <p className="text-xs text-zinc-500">{memberCount} member{memberCount !== 1 ? "s" : ""}</p>
                          </div>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {/* Impersonation Sandbox: impersonate the owner/first member */}
                        {org.members[0] && (
                          <Button
                            onClick={() => handleImpersonate(org.members[0].user.id)}
                            disabled={impersonating === org.members[0].user.id}
                            variant="outline"
                            className="h-8 px-3 border-border/40 hover:bg-zinc-900 text-xs gap-1.5 text-zinc-300"
                          >
                            {impersonating === org.members[0].user.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
                            Impersonate
                          </Button>
                        )}

                        {/* Suspension Toggle */}
                        <Button
                          onClick={() => handleToggleSuspension(org.id, isSuspended)}
                          disabled={togglingOrgId === org.id}
                          className={`h-8 px-3 text-xs gap-1.5 font-semibold ${
                            isSuspended
                              ? "bg-emerald-500/90 text-zinc-950 hover:bg-emerald-500"
                              : "bg-red-500/90 text-zinc-50 hover:bg-red-500"
                          }`}
                        >
                          {togglingOrgId === org.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isSuspended ? (
                            <>
                              <Play className="h-3.5 w-3.5" /> Reinstate
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" /> Suspend
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Member List */}
                    <div className="mt-4 pt-4 border-t border-border/15">
                      <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-2">Member Accounts</p>
                      <div className="flex flex-wrap gap-2">
                        {org.members.map((m) => (
                          <div key={m.user.id} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${m.user.banned ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-zinc-900/60 border-border/20 text-zinc-400"}`}>
                            <div className={`h-1.5 w-1.5 rounded-full ${m.user.banned ? "bg-red-500" : "bg-emerald-500"}`} />
                            {m.user.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
