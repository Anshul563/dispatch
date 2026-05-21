"use client"

import { use } from "react"
import { PortalProvider, PortalLayout } from "@/lib/portal-context"

export default function PortalRouteLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ agencySlug: string }>
}) {
  return (
    <PortalProvider params={params}>
      <PortalLayout>{children}</PortalLayout>
    </PortalProvider>
  )
}
