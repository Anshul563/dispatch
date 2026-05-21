"use client"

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
import { Building2, FileCheck2, CreditCard, Lock, ShieldCheck, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface PortalSidebarProps {
  orgName: string
  logoUrl?: string | null
  username: string
  userEmail: string
  userAvatar?: string | null
  onSignOut: () => void
  agencySlug: string
}

export function PortalSidebar({ orgName, logoUrl, username, userEmail, userAvatar, onSignOut, agencySlug }: PortalSidebarProps) {
  const pathname = usePathname()

  const initials = username
    ? username.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "CP"

  const navItems = [
    { title: "Overview", icon: Building2, href: `/${agencySlug}/overview` },
    { title: "Deliverables", icon: FileCheck2, href: `/${agencySlug}/deliverables` },
    { title: "Invoices", icon: CreditCard, href: `/${agencySlug}/invoices` },
    { title: "Vault", icon: Lock, href: `/${agencySlug}/vault` },
    { title: "Audit Log", icon: ShieldCheck, href: `/${agencySlug}/audit` },
  ]

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                {logoUrl ? (
                  <img src={logoUrl} alt={orgName} className="size-5 object-contain" />
                ) : (
                  <Building2 className="size-4" />
                )}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{orgName || "Portal"}</span>
                <span className="truncate text-xs text-muted-foreground">Client Portal</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="py-2">
        <SidebarMenu>
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  data-active={isActive || undefined}
                >
                  <Link href={item.href}>
                    <item.icon className="size-4" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <Avatar className="h-8 w-8 rounded-lg">
                {userAvatar && <AvatarImage src={userAvatar} alt={username} />}
                <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">@{username}</span>
                <span className="truncate text-xs text-muted-foreground">{userEmail}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onSignOut} tooltip="Sign out">
              <LogOut className="size-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
