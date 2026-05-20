"use server";

import { db } from "@/db";
import { milestones, vaultSecrets, invoices, auditLogs, user, organization, member } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

// Helper to get active session on server
async function getServerSession() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders,
  });
  return session;
}

// Fetch all portal info for the active slug
export async function getPortalData(agencySlug: string) {
  const session = await getServerSession();
  
  // Find organization by slug
  const org = await db.query.organization.findFirst({
    where: eq(organization.slug, agencySlug),
    with: {
      tenantSettings: true,
    },
  });

  if (!org) {
    return { error: "Organization not found" };
  }

  // Fetch milestones, invoices, secrets (masked)
  const orgMilestones = await db.query.milestones.findMany({
    where: eq(milestones.organizationId, org.id),
    orderBy: desc(milestones.createdAt),
  });

  const orgInvoices = await db.query.invoices.findMany({
    where: eq(invoices.organizationId, org.id),
    orderBy: desc(invoices.createdAt),
  });

  // Mask secret values in general query for safety
  const orgSecretsRaw = await db.query.vaultSecrets.findMany({
    where: eq(vaultSecrets.organizationId, org.id),
    orderBy: desc(vaultSecrets.createdAt),
  });

  const orgSecrets = orgSecretsRaw.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    createdAt: s.createdAt,
    value: "••••••••", // masked
  }));

  // Fetch recent audit logs for transparent client view
  const orgLogs = await db.query.auditLogs.findMany({
    where: eq(auditLogs.organizationId, org.id),
    orderBy: desc(auditLogs.createdAt),
    limit: 10,
  });

  return {
    organization: org,
    tenantSettings: org.tenantSettings,
    milestones: orgMilestones,
    invoices: orgInvoices,
    secrets: orgSecrets,
    auditLogs: orgLogs,
    session,
  };
}

// Update username for first-time login profile setup
export async function updatePortalUsername(userId: string, username: string) {
  const session = await getServerSession();
  if (!session || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  // Update user username
  await db.update(user)
    .set({ username: username.toLowerCase().replace(/[^a-z0-9_]/g, "") })
    .where(eq(user.id, userId));

  return { success: true };
}

// Approve milestone deliverables
export async function approvePortalMilestone(
  milestoneId: string,
  orgId: string,
  ip: string,
  userAgent: string
) {
  const session = await getServerSession();
  if (!session) {
    throw new Error("Unauthorized session access");
  }

  // Update Milestone Row
  await db.update(milestones)
    .set({
      status: "approved",
      progress: 100,
      approvedAt: new Date(),
      approvedByUserId: session.user.id,
      approvalIp: ip,
      approvalUserAgent: userAgent,
    })
    .where(and(eq(milestones.id, milestoneId), eq(milestones.organizationId, orgId)));

  // Write immutable Audit Log
  const logId = `log_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(auditLogs).values({
    id: logId,
    organizationId: orgId,
    userId: session.user.id,
    action: "milestone.approve",
    ipAddress: ip,
    userAgent: userAgent,
    details: JSON.stringify({
      milestoneId,
      approvedBy: session.user.name,
      timestamp: new Date().toISOString(),
    }),
  });

  return { success: true };
}

// Reveal vault secrets with step-up verification audit logging
export async function revealPortalSecret(
  secretId: string,
  orgId: string,
  ip: string,
  userAgent: string
) {
  const session = await getServerSession();
  if (!session) {
    throw new Error("Unauthorized access. Security clearance failed.");
  }

  // Fetch actual secret value
  const secret = await db.query.vaultSecrets.findFirst({
    where: and(eq(vaultSecrets.id, secretId), eq(vaultSecrets.organizationId, orgId)),
  });

  if (!secret) {
    throw new Error("Secret credential not found.");
  }

  // Decrypt secret (simulating dynamic security decipher key logic here)
  const decryptedValue = secret.encryptedValue; // In production, decrypt with encryption key

  // Write Audit Log entry
  const logId = `log_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(auditLogs).values({
    id: logId,
    organizationId: orgId,
    userId: session.user.id,
    action: "secret.reveal",
    ipAddress: ip,
    userAgent: userAgent,
    details: JSON.stringify({
      secretId,
      secretName: secret.name,
      revealedBy: session.user.name,
    }),
  });

  return { decryptedValue };
}

// Settle invoices via simulated Stripe flow
export async function payPortalInvoice(invoiceId: string, orgId: string, ip: string, userAgent: string) {
  const session = await getServerSession();
  if (!session) {
    throw new Error("Unauthorized session");
  }

  // Update invoice status to paid
  await db.update(invoices)
    .set({
      status: "paid",
      paidAt: new Date(),
    })
    .where(and(eq(invoices.id, invoiceId), eq(invoices.organizationId, orgId)));

  // Write to audit log
  const logId = `log_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(auditLogs).values({
    id: logId,
    organizationId: orgId,
    userId: session.user.id,
    action: "invoice.pay",
    ipAddress: ip,
    userAgent: userAgent,
    details: JSON.stringify({
      invoiceId,
      amountPaid: "Simulated Stripe Payment",
    }),
  });

  return { success: true };
}

// STAFF ACTIONS: Creating deliverables, secrets, invoices
export async function createStaffMilestone(orgId: string, title: string, description: string, progress: number) {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");

  const id = `ms_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(milestones).values({
    id,
    organizationId: orgId,
    title,
    description,
    progress,
    status: progress === 100 ? "approved" : "pending",
  });

  return { success: true };
}

export async function createStaffSecret(orgId: string, name: string, description: string, encryptedValue: string) {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");

  const id = `sec_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(vaultSecrets).values({
    id,
    organizationId: orgId,
    name,
    description,
    encryptedValue,
  });

  return { success: true };
}

export async function createStaffInvoice(orgId: string, amount: number, description: string, dueDate: Date) {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");

  const id = `inv_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(invoices).values({
    id,
    organizationId: orgId,
    amount,
    description,
    dueDate,
    status: "pending",
  });

  return { success: true };
}

// Global Super-Admin Control Center metrics & actions
export async function getSuperAdminData() {
  const session = await getServerSession();
  // Double-check platform role:
  if (!session || session.user.role !== "admin") {
    throw new Error("Access Denied: Platform Administrator clearance required.");
  }

  const allOrgs = await db.query.organization.findMany({
    with: {
      tenantSettings: true,
      members: {
        with: {
          user: true,
        }
      }
    }
  });

  const totalUsers = await db.select().from(user);
  const totalMilestones = await db.select().from(milestones);
  const totalLogs = await db.select().from(auditLogs);

  return {
    organizations: allOrgs,
    totalUsersCount: totalUsers.length,
    totalMilestonesCount: totalMilestones.length,
    totalLogsCount: totalLogs.length,
    session,
  };
}

// Platform organization suspension
export async function toggleTenantSuspension(orgId: string, isSuspended: boolean) {
  const session = await getServerSession();
  if (!session || session.user.role !== "admin") {
    throw new Error("Access Denied.");
  }

  // Update organization metadata or custom tenant_settings status
  // We can track suspension state using custom JSON or values.
  // Let's store custom attributes inside tenantSettings primaryHex if we want or just log it,
  // or we can ban the members or organization. Better-Auth organization plugin has member blocking capabilities.
  // Let's toggle the status or record a custom settings value. Let's record custom settings in tenantSettings.
  // Wait, let's update user accounts under this organization.
  const members = await db.query.member.findMany({
    where: eq(member.organizationId, orgId),
  });

  for (const m of members) {
    await db.update(user)
      .set({
        banned: isSuspended,
        banReason: isSuspended ? "Platform administrator suspension." : null,
      })
      .where(eq(user.id, m.userId));
  }

  return { success: true };
}
