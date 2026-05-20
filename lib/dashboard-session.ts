import "server-only";

import { cache } from "react";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { session as sessionTable } from "@/db/schema";

export const getDashboardSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.session.activeOrganizationId) {
    return {
      session,
      activeOrgId: session.session.activeOrganizationId,
    };
  }

  const firstMembership = await db.query.member.findFirst({
    where: (table, { eq }) => eq(table.userId, session.user.id),
    columns: {
      organizationId: true,
    },
  });

  if (!firstMembership) {
    redirect("/login");
  }

  await db
    .update(sessionTable)
    .set({ activeOrganizationId: firstMembership.organizationId })
    .where(eq(sessionTable.token, session.session.token));

  return {
    session,
    activeOrgId: firstMembership.organizationId,
  };
});
