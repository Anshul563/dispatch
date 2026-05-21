"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { usePortal } from "@/lib/portal-context"

export default function PortalRootRedirect() {
  const router = useRouter()
  const { agencySlug } = usePortal()

  useEffect(() => {
    router.replace(`/${agencySlug}/overview`)
  }, [agencySlug, router])

  return null
}
