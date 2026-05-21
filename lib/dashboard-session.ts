import "server-only";

import { cache } from "react";
import { and, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { invitation, member, session as sessionTable } from "@/db/schema";

export const getDashboardSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.session.activeOrganizationId) {
    await redirectClientsToPortal(session.user.id, session.session.activeOrganizationId);

    return {
      session,
      activeOrgId: session.session.activeOrganizationId,
    };
  }

  const firstMembership = await db.query.member.findFirst({
    where: (table, { eq }) => eq(table.userId, session.user.id),
    with: {
      organization: true,
    },
    columns: {
      organizationId: true,
      role: true,
    },
  });

  let activeOrgId = firstMembership?.organizationId;
  let activeRole = firstMembership?.role;
  let activeOrgSlug = firstMembership?.organization.slug;

  if (!activeOrgId) {
    const pendingInvitation = await db.query.invitation.findFirst({
      where: and(
        eq(invitation.email, session.user.email.toLowerCase()),
        eq(invitation.status, "pending"),
        gt(invitation.expiresAt, new Date()),
      ),
      with: {
        organization: true,
      },
    });

    if (pendingInvitation) {
      const role = pendingInvitation.role || "client";

      await db.insert(member).values({
        id: `member_${crypto.randomUUID()}`,
        organizationId: pendingInvitation.organizationId,
        userId: session.user.id,
        role,
        createdAt: new Date(),
      });

      await db
        .update(invitation)
        .set({ status: "accepted" })
        .where(eq(invitation.id, pendingInvitation.id));

      activeOrgId = pendingInvitation.organizationId;
      activeRole = role;
      activeOrgSlug = pendingInvitation.organization.slug;
    }
  }

  if (!activeOrgId) {
    redirect("/login");
  }

  await db
    .update(sessionTable)
    .set({ activeOrganizationId: activeOrgId })
    .where(eq(sessionTable.token, session.session.token));

  if (activeRole === "client" && activeOrgSlug) {
    redirect(`/${activeOrgSlug}`);
  }

  return {
    session,
    activeOrgId,
  };
});

async function redirectClientsToPortal(userId: string, organizationId: string) {
  const activeMembership = await db.query.member.findFirst({
    where: and(eq(member.userId, userId), eq(member.organizationId, organizationId)),
    with: {
      organization: true,
    },
    columns: {
      role: true,
    },
  });

  if (activeMembership?.role === "client") {
    redirect(`/${activeMembership.organization.slug}`);
  }
}
