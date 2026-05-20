import { db } from "@/db";
import { getDashboardSession } from "@/lib/dashboard-session";
import { ThemeInjector } from "@/components/theme-injector";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { session, activeOrgId } = await getDashboardSession();

  // 2. Fetch the organization AND its custom branding in one shot
  const orgWithBranding = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.id, activeOrgId),
    with: { 
      tenantSettings: true
    },
  });

  // 3. Query all memberships for this user to pass to organization switcher
  const userMemberships = await db.query.member.findMany({
    where: (table, { eq }) => eq(table.userId, session.user.id),
    with: {
      organization: {
        with: {
          tenantSettings: true,
        },
      },
    },
  });

  const organizations = userMemberships.map((m) => ({
    id: m.organization.id,
    name: m.organization.name,
    slug: m.organization.slug,
    logoUrl: m.organization.tenantSettings?.logoUrl || null,
  }));

  // 4. Extract the custom white-label styles (with safe fallbacks)
  const primaryBrandColor = orgWithBranding?.tenantSettings?.primaryHex || "#09090b";
  const borderRoundingValue = orgWithBranding?.tenantSettings?.borderRadius || 5;

  return (
    // 5. Inject the colors directly into your components wrapper
    <ThemeInjector primaryHex={primaryBrandColor} radiusDecimal={borderRoundingValue / 10}>
      <SidebarProvider>
        <AppSidebar
          user={{
            name: session.user.name,
            email: session.user.email,
            avatar: session.user.image,
          }}
          activeOrgId={activeOrgId}
          organizations={organizations}
        />
        <SidebarInset className="bg-zinc-950/20 text-zinc-100 flex flex-col min-h-screen">
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-800 px-6 gap-2 transition-[width,height] ease-linear">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1 text-zinc-400 hover:text-zinc-200" />
              <Separator orientation="vertical" className="mr-2 h-4 bg-zinc-800" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/dashboard" className="text-zinc-400 hover:text-zinc-200">
                      Workspace
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block text-zinc-600" />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-zinc-200 font-medium">{orgWithBranding?.name}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <div className="text-xs text-zinc-500 font-mono">
              Authenticated: {session.user.email}
            </div>
          </header>
          <main className="flex-1 p-6 overflow-y-auto">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ThemeInjector>
  );
}
