import { db } from "@/db";
import { getDashboardSession } from "@/lib/dashboard-session";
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

  const orgWithBranding = await db.query.organization.findFirst({
    where: (table, { eq }) => eq(table.id, activeOrgId),
  });

  const userMemberships = await db.query.member.findMany({
    where: (table, { eq }) => eq(table.userId, session.user.id),
    with: {
      organization: true,
    },
  });

  const organizations = userMemberships.map((m) => ({
    id: m.organization.id,
    name: m.organization.name,
    slug: m.organization.slug,
  }));

  return (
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
      <SidebarInset className="bg-background text-foreground flex flex-col min-h-screen">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border px-6 gap-2 transition-[width,height] ease-linear">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
            <Separator orientation="vertical" className="mr-2 h-4 bg-border" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard" className="text-muted-foreground hover:text-foreground">
                    Workspace
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block text-muted" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-medium">{orgWithBranding?.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            Authenticated: {session.user.email}
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
