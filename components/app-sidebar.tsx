"use client"

import * as React from "react"
import { LayoutDashboard, Sliders, Lock, CheckCircle2, CreditCard, ShieldAlert, UserCircle, Users } from "lucide-react"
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
} from "@/components/ui/sidebar"
import { Building2 } from "lucide-react"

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
      icon: <LayoutDashboard className="size-4" />,
    },
    {
      title: "Milestones",
      url: "/dashboard/milestones",
      icon: <CheckCircle2 className="size-4" />,
    },
    {
      title: "Secret Vault",
      url: "/dashboard/vault",
      icon: <Lock className="size-4" />,
    },
    {
      title: "Billing",
      url: "/dashboard/billing",
      icon: <CreditCard className="size-4" />,
    },
    {
      title: "Profile",
      url: "/dashboard/profile",
      icon: <UserCircle className="size-4" />,
    },
    {
      title: "Teams",
      url: "/dashboard/team",
      icon: <Users className="size-4" />,
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: <Sliders className="size-4" />,
    },
    {
      title: "Super Admin",
      url: "/super-admin",
      icon: <ShieldAlert className="size-4" />,
    },
  ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Building2 className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{activeOrg?.name || "Workspace"}</span>
                <span className="truncate text-xs text-muted-foreground">Workspace</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="px-2 py-4">
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
