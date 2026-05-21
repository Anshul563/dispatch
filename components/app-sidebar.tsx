"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Sliders,
  Lock,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  UserCircle,
  Users,
  Building2,
} from "lucide-react"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"

interface OrganizationItem {
  id: string
  name: string
  slug: string
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: {
    name: string
    email: string
    avatar?: string | null
  }
  activeOrgId: string
  organizations: OrganizationItem[]
}

export function AppSidebar({ user, activeOrgId, organizations, ...props }: AppSidebarProps) {
  const activeOrg = organizations.find((o) => o.id === activeOrgId) || organizations[0]

  const navMain = [
    {
      title: "Overview",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Milestones",
      url: "/dashboard/milestones",
      icon: CheckCircle2,
    },
    {
      title: "Secret Vault",
      url: "/dashboard/vault",
      icon: Lock,
    },
    {
      title: "Billing",
      url: "/dashboard/billing",
      icon: CreditCard,
    },
    {
      title: "Profile",
      url: "/dashboard/profile",
      icon: UserCircle,
    },
    {
      title: "Teams",
      url: "/dashboard/team",
      icon: Users,
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: Sliders,
    },
    {
      title: "Super Admin",
      url: "/super-admin",
      icon: ShieldAlert,
    },
  ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Building2 className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{activeOrg?.name || "Workspace"}</span>
                  <span className="truncate text-xs text-muted-foreground">Workspace</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="py-2">
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="py-4">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
