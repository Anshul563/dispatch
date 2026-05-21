import { ThemeInjector } from "@/components/theme-injector";
import { db } from "@/db";

interface PortalLayoutProps {
  children: React.ReactNode;
  params: Promise<{ agencySlug: string }>;
}

export default async function PortalLayout({ children, params }: PortalLayoutProps) {
  const { agencySlug } = await params;

  const org = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.slug, agencySlug),
    with: {
      tenantSettings: true,
    },
  });

  const tenant = org?.tenantSettings;
  const primaryBrandColor = tenant?.primaryHex || "#2563eb";
  const borderRoundingValue = tenant?.borderRadius !== undefined ? tenant.borderRadius / 10 : 0.5;

  return (
    <ThemeInjector primaryHex={primaryBrandColor} radiusDecimal={borderRoundingValue}>
      <div className="min-h-screen bg-zinc-950 text-zinc-100">{children}</div>
    </ThemeInjector>
  );
}
