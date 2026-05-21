"use client";

import React, { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
  X,
  Loader2,
} from "lucide-react";

type Team = {
  id: string;
  name: string;
  organizationId: string;
  createdAt: Date;
  updatedAt?: Date;
};

type TeamMember = {
  id: string;
  teamId: string;
  userId: string;
  createdAt: Date;
  user?: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
};

type OrganizationMember = {
  id: string;
  userId: string;
  role: string;
  createdAt: Date;
  teamId?: string;
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
};

export default function TeamPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [orgMembers, setOrgMembers] = useState<OrganizationMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadTeams() {
      try {
        const { data, error } = await authClient.organization.listTeams();
        if (error) throw new Error(error.message);
        if (!cancelled) setTeams(data || []);
      } catch (err) {
        console.error("Failed to fetch teams:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadTeams();
    return () => { cancelled = true; };
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage("");
    try {
      const { data, error } = await authClient.organization.createTeam({ name: newTeamName.trim() });
      if (error) throw new Error(error.message);
      setSuccessMessage(`Team "${data?.name}" created successfully!`);
      setNewTeamName("");
      setCreateDialogOpen(false);
      const { data: newData } = await authClient.organization.listTeams();
      if (newData) setTeams(newData);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to create team.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveTeam = async (teamId: string, teamName: string) => {
    if (!confirm(`Delete "${teamName}"? This cannot be undone.`)) return;
    setActionLoading(true);
    setErrorMessage("");
    try {
      const { error } = await authClient.organization.removeTeam({ teamId });
      if (error) throw new Error(error.message);
      setSuccessMessage(`Team "${teamName}" deleted.`);
      setTeams((prev) => prev.filter((t) => t.id !== teamId));
      if (selectedTeam?.id === teamId) { setSelectedTeam(null); setTeamMembers([]); }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to delete team.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenTeam = async (team: Team) => {
    setSelectedTeam(team);
    setLoadingMembers(true);
    setErrorMessage("");
    try {
      const [membersRes, orgMembersRes] = await Promise.all([
        authClient.organization.listTeamMembers({ query: { teamId: team.id } }),
        authClient.organization.listMembers(),
      ]);
      if (membersRes.error) throw new Error(membersRes.error.message);
      if (orgMembersRes.error) throw new Error(orgMembersRes.error.message);
      const rawMembers = membersRes.data || [];
      const orgList = orgMembersRes.data?.members || [];
      const enrichedMembers: TeamMember[] = rawMembers.map((tm) => {
        const orgMember = orgList.find((om) => om.userId === tm.userId);
        return { ...tm, user: orgMember ? orgMember.user : { id: tm.userId, name: "Unknown", email: "" } };
      });
      setTeamMembers(enrichedMembers);
      setOrgMembers(orgList);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load team members.");
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleAddMemberToTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage("");
    if (!selectedTeam) return;
    const orgMember = orgMembers.find((m) => m.user.email.toLowerCase() === inviteEmail.toLowerCase());
    if (orgMember) {
      try {
        const { error } = await authClient.organization.addTeamMember({ teamId: selectedTeam.id, userId: orgMember.userId });
        if (error) throw new Error(error.message);
        setSuccessMessage(`${inviteEmail} added to team!`);
        setInviteEmail("");
        setInviteDialogOpen(false);
        handleOpenTeam(selectedTeam);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : "Failed to add member.");
      }
    } else {
      try {
        const { error } = await authClient.organization.inviteMember({ email: inviteEmail, role: [inviteRole as "admin" | "member" | "client"], teamId: selectedTeam.id });
        if (error) throw new Error(error.message);
        setSuccessMessage(`Invitation sent to ${inviteEmail}!`);
        setInviteEmail("");
        setInviteDialogOpen(false);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : "Failed to send invitation.");
      }
    }
    setActionLoading(false);
  };

  const handleRemoveMember = async (userId: string) => {
    if (!selectedTeam) return;
    setActionLoading(true);
    try {
      const { error } = await authClient.organization.removeTeamMember({ teamId: selectedTeam.id, userId });
      if (error) throw new Error(error.message);
      setSuccessMessage("Member removed from team.");
      handleOpenTeam(selectedTeam);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to remove member.");
    } finally {
      setActionLoading(false);
    }
  };

  const nonMemberEmails = inviteEmail ? orgMembers.filter((m) => !teamMembers.some((tm) => tm.userId === m.userId)) : [];

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-sm text-muted-foreground">Create and manage teams within your organization.</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Create Team
        </Button>
      </div>

      {successMessage && (
        <Alert className="border-success/30 bg-success/10 text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <AlertDescription className="flex items-center justify-between">
            {successMessage}
            <button onClick={() => setSuccessMessage("")} className="hover:text-success/80 ml-auto">
              <X className="h-4 w-4" />
            </button>
          </AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <AlertDescription className="flex items-center justify-between">
            {errorMessage}
            <button onClick={() => setErrorMessage("")} className="ml-auto hover:text-destructive">
              <X className="h-4 w-4" />
            </button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full flex h-32 items-center justify-center text-muted-foreground">Loading teams...</div>
        ) : teams.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
            <Users className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium">No teams yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Create your first team to organize members.</p>
            <Button onClick={() => setCreateDialogOpen(true)} variant="outline" className="mt-4">
              <Plus className="mr-2 h-4 w-4" /> Create Team
            </Button>
          </div>
        ) : (
          teams.map((team) => (
            <Card
              key={team.id}
              className={`cursor-pointer transition-all hover:border-primary/50 hover:bg-card ${selectedTeam?.id === team.id ? "border-primary/50 bg-card" : ""}`}
              onClick={() => handleOpenTeam(team)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{team.name}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        Created {new Date(team.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e) => { e.stopPropagation(); handleRemoveTeam(team.id, team.name); }}
                    disabled={actionLoading}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>

      {selectedTeam && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Users className="h-5 w-5" /> {selectedTeam.name}
              </CardTitle>
              <CardDescription>
                {teamMembers.length} member{teamMembers.length !== 1 ? "s" : ""} in this team
              </CardDescription>
            </div>
            <Button onClick={() => setInviteDialogOpen(true)} size="sm">
              <UserPlus className="mr-2 h-4 w-4" /> Add Member
            </Button>
          </CardHeader>
          <CardContent>
            {loadingMembers ? (
              <div className="flex h-24 items-center justify-center text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading members...
              </div>
            ) : teamMembers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No members in this team yet.</p>
            ) : (
              <div className="space-y-2">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between rounded-lg border bg-muted p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                        {(member.user?.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{member.user?.name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{member.user?.email || ""}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveMember(member.userId)} disabled={actionLoading} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-xs">
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a New Team</DialogTitle>
            <DialogDescription>Give your team a name. You can add members after creation.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTeam}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="team-name">Team Name</Label>
                <Input id="team-name" placeholder="e.g., Engineering, Design, Marketing" value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} required autoFocus />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={actionLoading || !newTeamName.trim()}>
                {actionLoading ? "Creating..." : "Create Team"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Member to {selectedTeam?.name}</DialogTitle>
            <DialogDescription>Add an existing org member or invite someone new.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMemberToTeam}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="member-email">Email Address</Label>
                <Input id="member-email" type="email" placeholder="member@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required autoFocus />
              </div>
              {!orgMembers.some((m) => m.user.email.toLowerCase() === inviteEmail.toLowerCase()) && inviteEmail && (
                <div className="space-y-2">
                  <Label htmlFor="member-role">Role</Label>
                  <Select value={inviteRole} onValueChange={setInviteRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="client">Client</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              {nonMemberEmails.length > 0 && !orgMembers.some((m) => m.user.email.toLowerCase() === inviteEmail.toLowerCase()) && (
                <div className="rounded-lg border bg-muted p-3">
                  <p className="text-xs text-muted-foreground mb-2">Quick add from org members:</p>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {nonMemberEmails.slice(0, 5).map((m) => (
                      <button key={m.userId} type="button" onClick={() => setInviteEmail(m.user.email)} className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md hover:bg-muted/80 text-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs">
                          {m.user.name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <span>{m.user.name}</span>
                        <span className="text-muted-foreground text-xs ml-auto">{m.user.email}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={actionLoading || !inviteEmail.trim()}>
                {actionLoading ? "Adding..." : orgMembers.some((m) => m.user.email.toLowerCase() === inviteEmail.toLowerCase()) ? "Add to Team" : "Send Invitation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
