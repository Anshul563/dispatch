"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { createStaffMilestone } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Plus, Loader2, X, Clock, BarChart2 } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  description: string | null;
  status: string;
  progress: number;
  approvedAt: string | null;
  approvedByUserId: string | null;
  createdAt: string;
}

export default function MilestonesPage() {
  const [orgId, setOrgId] = useState<string | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [progress, setProgress] = useState(0);

  const fetchMilestones = async () => {
    setLoading(true);
    try {
      const sessionData = await authClient.getSession();
      const activeOrgId = (sessionData?.data?.session as any)?.activeOrganizationId;
      if (!activeOrgId) return;
      setOrgId(activeOrgId);

      const res = await fetch(`/api/milestones?orgId=${activeOrgId}`);
      if (res.ok) {
        const data = await res.json();
        setMilestones(data.milestones || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMilestones(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    setCreating(true);
    setCreateError("");

    try {
      await createStaffMilestone(orgId, title.trim(), description.trim(), progress);
      setTitle(""); setDescription(""); setProgress(0);
      setShowCreateModal(false);
      await fetchMilestones();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create milestone.");
    } finally {
      setCreating(false);
    }
  };

  const pending = milestones.filter(m => m.status === "pending");
  const approved = milestones.filter(m => m.status === "approved");

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-primary" />
            Project Milestones
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Create and track deliverables. Clients sign off directly from their portal, creating an immutable audit trail.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-primary text-primary-foreground hover:opacity-90 h-9 gap-2">
          <Plus className="h-4 w-4" /> New Milestone
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Deliverables", value: milestones.length, icon: BarChart2, color: "text-zinc-400" },
          { label: "Pending Sign-Off", value: pending.length, icon: Clock, color: "text-amber-400" },
          { label: "Client Approved", value: approved.length, icon: CheckCircle2, color: "text-emerald-400" },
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

      {loading ? (
        <div className="flex items-center justify-center py-20 text-zinc-500">
          <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading milestones...
        </div>
      ) : milestones.length === 0 ? (
        <Card className="border-border/30 bg-card/10 text-center py-16">
          <div className="flex flex-col items-center gap-3 text-zinc-500">
            <CheckCircle2 className="h-10 w-10 text-zinc-700" />
            <p className="text-sm">No milestones yet. Create your first project deliverable.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {milestones.map((ms) => (
            <Card key={ms.id} className="border-border/30 bg-card/20 backdrop-blur-md hover:border-border/60 transition-all">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base text-zinc-100">{ms.title}</CardTitle>
                    {ms.description && <CardDescription className="text-xs text-zinc-400 mt-1">{ms.description}</CardDescription>}
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                    ms.status === "approved"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  }`}>
                    {ms.status === "approved" ? "Approved" : "Pending Sign-Off"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Progress</span>
                    <span className="font-semibold text-zinc-300">{ms.progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-700 rounded-full"
                      style={{ width: `${ms.progress}%` }}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-zinc-950/20 border-t border-border/20 px-6 py-2.5 text-xs text-zinc-500 flex justify-between">
                <span>Created: {new Date(ms.createdAt).toLocaleDateString()}</span>
                {ms.approvedAt && (
                  <span className="text-emerald-500">Signed off: {new Date(ms.approvedAt).toLocaleDateString()}</span>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg border-border/40 bg-zinc-900 text-zinc-100 ring-1 ring-border/50">
            <CardHeader className="flex flex-row items-start justify-between pb-4">
              <div>
                <CardTitle className="text-lg font-bold">New Milestone</CardTitle>
                <CardDescription className="text-xs text-zinc-400 mt-1">Define a client-facing deliverable or project checkpoint.</CardDescription>
              </div>
              <Button onClick={() => setShowCreateModal(false)} variant="ghost" className="h-8 w-8 p-0 hover:bg-zinc-800">
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {createError && (
                <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{createError}</div>
              )}
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ms-title" className="text-zinc-300">Milestone Title</Label>
                  <Input id="ms-title" placeholder="e.g. Homepage Design Handoff" className="border-border bg-zinc-950/20 text-zinc-100" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ms-desc" className="text-zinc-300">Description <span className="text-zinc-600">(optional)</span></Label>
                  <Input id="ms-desc" placeholder="What has been delivered..." className="border-border bg-zinc-950/20 text-zinc-100" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ms-progress" className="text-zinc-300">
                    Initial Progress: <span className="text-primary font-semibold">{progress}%</span>
                  </Label>
                  <input
                    id="ms-progress"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" onClick={() => setShowCreateModal(false)} variant="outline" className="w-1/2 border-border/40 hover:bg-zinc-950 text-xs">Cancel</Button>
                  <Button type="submit" disabled={creating} className="w-1/2 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-xs font-semibold h-10">
                    {creating ? "Creating Milestone..." : "Create Milestone"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
