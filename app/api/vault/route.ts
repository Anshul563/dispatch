import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { vaultSecrets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orgId = request.nextUrl.searchParams.get("orgId");
  if (!orgId) return NextResponse.json({ error: "Missing orgId" }, { status: 400 });

  const secrets = await db.query.vaultSecrets.findMany({
    where: eq(vaultSecrets.organizationId, orgId),
    columns: { id: true, name: true, description: true, createdAt: true },
  });

  return NextResponse.json({ secrets });
}
