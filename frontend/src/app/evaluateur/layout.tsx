"use client"

import { type ReactNode } from "react"
import { DashboardLayout } from "@/components/DashboardLayout"
import { EvaluateurGuard } from "@/components/RouteGuard"

export default function EvaluateurLayout({ children }: { children: ReactNode }) {
  return (
    <EvaluateurGuard>
      <DashboardLayout>{children}</DashboardLayout>
    </EvaluateurGuard>
  )
}
