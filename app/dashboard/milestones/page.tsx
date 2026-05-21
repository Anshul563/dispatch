"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { createStaffMilestone } from "@/app/(portal)/[agencySlug]/actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle2, Plus, Loader2, Clock, BarChart2 } from "lucide-react";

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
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-primary" />
            Project Milestones
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create and track deliverables. Clients sign off directly from their portal, creating an immutable audit trail.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="h-9 gap-2">
          <Plus className="h-4 w-4" /> New Milestone
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Deliverables", value: milestones.length, icon: BarChart2, color: "text-muted-foreground" },
          { label: "Pending Sign-Off", value: pending.length, icon: Clock, color: "text-warning" },
          { label: "Client Approved", value: approved.length, icon: CheckCircle2, color: "text-success" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className={`h-8 w-8 ${color} shrink-0`} />
              <div>
                <p className="text-2xl font-black">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mr-3" /> Loading milestones...
        </div>
      ) : milestones.length === 0 ? (
        <Card className="text-center py-16">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <CheckCircle2 className="h-10 w-10 text-muted" />
            <p className="text-sm">No milestones yet. Create your first project deliverable.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {milestones.map((ms) => (
            <Card key={ms.id} className="hover:bg-accent/50 transition-colors">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base">{ms.title}</CardTitle>
                    {ms.description && <CardDescription className="text-xs mt-1">{ms.description}</CardDescription>}
                  </div>
                  <Badge
                    variant={ms.status === "approved" ? "default" : "secondary"}
                    className={ms.status === "approved" ? "bg-success/15 text-success border-success/20" : "bg-warning/15 text-warning-foreground border-warning/20"}
                  >
                    {ms.status === "approved" ? "Approved" : "Pending Sign-Off"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span className="font-semibold">{ms.progress}%</span>
                  </div>
                  <Progress value={ms.progress} className="h-2" />
                </div>
              </CardContent>
              <CardFooter className="bg-muted/50 border-t px-6 py-2.5 text-xs text-muted-foreground flex justify-between">
                <span>Created: {new Date(ms.createdAt).toLocaleDateString()}</span>
                {ms.approvedAt && (
                  <span className="text-success">Signed off: {new Date(ms.approvedAt).toLocaleDateString()}</span>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Milestone</DialogTitle>
            <DialogDescription>Define a client-facing deliverable or project checkpoint.</DialogDescription>
          </DialogHeader>
          {createError && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">{createError}</div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ms-title">Milestone Title</Label>
              <Input id="ms-title" placeholder="e.g. Homepage Design Handoff" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ms-desc">Description <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="ms-desc" placeholder="What has been delivered..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ms-progress">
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
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button type="submit" disabled={creating} onClick={handleCreate}>
              {creating ? "Creating..." : "Create Milestone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
