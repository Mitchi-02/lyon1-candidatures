"use client"

import { type ReactNode } from "react"
import { DashboardLayout } from "@/components/DashboardLayout"
import { ResponsableGuard } from "@/components/RouteGuard"

export default function ResponsableLayout({ children }: { children: ReactNode }) {
  return (
    <ResponsableGuard>
      <DashboardLayout>{children}</DashboardLayout>
    </ResponsableGuard>
  )
}
