"use server";

import { db } from "@/db";
import { tenantSettings } from "@/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// Action: Save custom branding changes straight to the multi-tenant architecture map
export async function updateTenantBranding(formData: {
  primaryHex: string;
  borderRadius: number;
  logoUrl?: string;
}) {
  // 1. Authenticate the active worker session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.session.activeOrganizationId) {
    throw new Error("UNAUTHORIZED ACCESS: Missing active workspace state.");
  }

  const orgId = session.session.activeOrganizationId;

  // 2. Perform an Upsert operation using Drizzle
  const existingSettings = await db.query.tenantSettings.findFirst({
    where: eq(tenantSettings.organizationId, orgId),
  });

  if (existingSettings) {
    await db
      .update(tenantSettings)
      .set({
        primaryHex: formData.primaryHex,
        borderRadius: formData.borderRadius,
        logoUrl: formData.logoUrl,
        updatedAt: new Date(),
      })
      .where(eq(tenantSettings.organizationId, orgId));
  } else {
    await db.insert(tenantSettings).values({
      id: crypto.randomUUID(),
      organizationId: orgId,
      primaryHex: formData.primaryHex,
      borderRadius: formData.borderRadius,
      logoUrl: formData.logoUrl,
    });
  }

  // 3. Purge the framework cache layer to visually re-render the changes immediately
  revalidatePath("/dashboard");
}