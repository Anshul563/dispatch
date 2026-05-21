"use client"

import * as React from "react"
import { LayoutDashboard, Sliders, Lock, CheckCircle2, CreditCard, ShieldAlert, UserCircle, Users } from "lucide-react"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

interface OrganizationItem {
  id: string
  name: string
  slug: string
  logoUrl?: string | null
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
        <TeamSwitcher organizations={organizations} activeOrgId={activeOrgId} />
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
