"use client";

import React, { useState, useEffect, useCallback } from "react";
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
  Users,
  Plus,
  Mail,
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
  createdAt: string;
  user: {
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

  const fetchTeams = useCallback(async () => {
    try {
      const { data, error } = await authClient.organization.listTeams();
      if (error) throw new Error(error.message);
      setTeams(data || []);
    } catch (err) {
      console.error("Failed to fetch teams:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage("");

    try {
      const { data, error } = await authClient.organization.createTeam({
        name: newTeamName.trim(),
      });

      if (error) throw new Error(error.message);

      setSuccessMessage(`Team "${data?.name}" created successfully!`);
      setNewTeamName("");
      setCreateDialogOpen(false);
      fetchTeams();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to create team.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTeam = async (teamId: string, teamName: string) => {
    if (!confirm(`Delete "${teamName}"? This cannot be undone.`)) return;

    setActionLoading(true);
    setErrorMessage("");

    try {
      const { error } = await authClient.organization.deleteTeam({ teamId });
      if (error) throw new Error(error.message);

      setSuccessMessage(`Team "${teamName}" deleted.`);
      setTeams((prev) => prev.filter((t) => t.id !== teamId));
      if (selectedTeam?.id === teamId) {
        setSelectedTeam(null);
        setTeamMembers([]);
      }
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
        authClient.organization.listTeamMembers({ teamId: team.id }),
        authClient.organization.listMembers(),
      ]);

      if (membersRes.error) throw new Error(membersRes.error.message);
      if (orgMembersRes.error) throw new Error(orgMembersRes.error.message);

      setTeamMembers(membersRes.data || []);
      setOrgMembers(orgMembersRes.data || []);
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
        const { error } = await authClient.organization.addTeamMember({
          teamId: selectedTeam.id,
          userId: orgMember.userId,
        });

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
        const { error } = await authClient.organization.inviteMember({
          email: inviteEmail,
          role: inviteRole,
          teamId: selectedTeam.id,
        });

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

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedTeam) return;
    setActionLoading(true);

    try {
      const { error } = await authClient.organization.removeTeamMember({
        teamId: selectedTeam.id,
        memberId,
      });

      if (error) throw new Error(error.message);

      setSuccessMessage("Member removed from team.");
      handleOpenTeam(selectedTeam);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to remove member.");
    } finally {
      setActionLoading(false);
    }
  };

  const nonMemberEmails = inviteEmail
    ? orgMembers.filter(
        (m) => !teamMembers.some((tm) => tm.userId === m.userId)
      )
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6 text-zinc-100">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-sm text-zinc-400">Create and manage teams within your organization.</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Create Team
        </Button>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {successMessage}
          <button onClick={() => setSuccessMessage("")} className="ml-auto hover:text-emerald-300">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" /> {errorMessage}
          <button onClick={() => setErrorMessage("")} className="ml-auto hover:text-red-300">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full flex h-32 items-center justify-center text-zinc-500">Loading teams...</div>
        ) : teams.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 p-12 text-center">
            <Users className="mb-4 h-12 w-12 text-zinc-600" />
            <h3 className="text-lg font-medium text-zinc-300">No teams yet</h3>
            <p className="mt-1 text-sm text-zinc-500">Create your first team to organize members.</p>
            <Button onClick={() => setCreateDialogOpen(true)} variant="outline" className="mt-4">
              <Plus className="mr-2 h-4 w-4" /> Create Team
            </Button>
          </div>
        ) : (
          teams.map((team) => (
            <Card
              key={team.id}
              className={`border-border/40 bg-card/25 backdrop-blur-md cursor-pointer transition-all hover:border-primary/50 hover:bg-card/40 ${
                selectedTeam?.id === team.id ? "border-primary/50 bg-card/40" : ""
              }`}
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
                      <CardDescription className="text-xs text-zinc-500">
                        Created {new Date(team.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTeam(team.id, team.name);
                    }}
                    disabled={actionLoading}
                    className="text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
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
        <Card className="border-border/40 bg-card/25 backdrop-blur-md">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Users className="h-5 w-5" /> {selectedTeam.name}
              </CardTitle>
              <CardDescription className="text-zinc-400">
                {teamMembers.length} member{teamMembers.length !== 1 ? "s" : ""} in this team
              </CardDescription>
            </div>
            <Button
              onClick={() => setInviteDialogOpen(true)}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <UserPlus className="mr-2 h-4 w-4" /> Add Member
            </Button>
          </CardHeader>
          <CardContent>
            {loadingMembers ? (
              <div className="flex h-24 items-center justify-center text-zinc-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading members...
              </div>
            ) : teamMembers.length === 0 ? (
              <p className="text-center text-zinc-500 py-8">No members in this team yet.</p>
            ) : (
              <div className="space-y-2">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg border border-border/30 bg-zinc-950/30 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-sm font-medium text-zinc-300">
                        {member.user.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="font-medium text-zinc-100 text-sm">{member.user.name}</p>
                        <p className="text-xs text-zinc-500">{member.user.email}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMember(member.userId)}
                      disabled={actionLoading}
                      className="text-zinc-500 hover:text-red-400 hover:bg-red-500/10 text-xs"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create Team Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle>Create a New Team</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Give your team a name. You can add members after creation.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTeam}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="team-name" className="text-zinc-300">Team Name</Label>
                <Input
                  id="team-name"
                  placeholder="e.g., Engineering, Design, Marketing"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="border-zinc-700 bg-zinc-800/50"
                  required
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={actionLoading || !newTeamName.trim()}>
                {actionLoading ? "Creating..." : "Create Team"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invite Member Dialog */}
      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle>Add Member to {selectedTeam?.name}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Add an existing org member or invite someone new.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMemberToTeam}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="member-email" className="text-zinc-300">Email Address</Label>
                <Input
                  id="member-email"
                  type="email"
                  placeholder="member@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="border-zinc-700 bg-zinc-800/50"
                  required
                  autoFocus
                />
              </div>

              {!orgMembers.some((m) => m.user.email.toLowerCase() === inviteEmail.toLowerCase()) && inviteEmail && (
                <div className="space-y-2">
                  <Label htmlFor="member-role" className="text-zinc-300">Role</Label>
                  <select
                    id="member-role"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="flex h-9 w-full rounded-3xl border border-zinc-700 bg-zinc-800/50 px-3 py-1 text-sm text-zinc-100 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                    <option value="client">Client</option>
                  </select>
                </div>
              )}

              {nonMemberEmails.length > 0 && !orgMembers.some((m) => m.user.email.toLowerCase() === inviteEmail.toLowerCase()) && (
                <div className="rounded-lg border border-zinc-700/50 bg-zinc-800/30 p-3">
                  <p className="text-xs text-zinc-400 mb-2">Quick add from org members:</p>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {nonMemberEmails.slice(0, 5).map((m) => (
                      <button
                        key={m.userId}
                        type="button"
                        onClick={() => setInviteEmail(m.user.email)}
                        className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md hover:bg-zinc-700/50 text-sm"
                      >
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-xs text-zinc-300">
                          {m.user.name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <span className="text-zinc-300">{m.user.name}</span>
                        <span className="text-zinc-500 text-xs ml-auto">{m.user.email}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteDialogOpen(false)}>
                Cancel
              </Button>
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
