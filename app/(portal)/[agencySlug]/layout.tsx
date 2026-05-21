import { db } from "@/db";

interface PortalLayoutProps {
  children: React.ReactNode;
  params: Promise<{ agencySlug: string }>;
}

export default async function PortalLayout({ children, params }: PortalLayoutProps) {
  const { agencySlug } = await params;

  const org = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.slug, agencySlug),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">{children}</div>
  );
}
