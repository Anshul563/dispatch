import { ThemeInjector } from "@/components/theme-injector";
import { db } from "@/db";
import { eq } from "drizzle-orm";

interface PortalLayoutProps {
  children: React.ReactNode;
  params: Promise<{ agencySlug: string }>;
}

export default async function PortalLayout({ children, params }: PortalLayoutProps) {
  const { agencySlug } = await params;

  // Fetch specific workspace configurations securely
  const org = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.slug, agencySlug),
    with: {
      tenantSettings: true,
    },
  });

  const tenant = org?.tenantSettings;

  // Fallback defaults if tenant custom configurations are missing
  const primaryBrandColor = tenant?.primaryHex || "#09090b";
  const borderRoundingValue = tenant?.borderRadius !== undefined ? tenant.borderRadius / 10 : 0.5;

  return (
    <ThemeInjector primaryHex={primaryBrandColor} radiusDecimal={borderRoundingValue}>
      <header className="border-b px-6 py-4">
        {/* If tenant logo exists, inject dynamically */}
        <img src={tenant?.logoUrl || "/default-logo.svg"} alt="Logo" className="h-8 w-auto" />
      </header>
      <main className="p-8">{children}</main>
    </ThemeInjector>
  );
}