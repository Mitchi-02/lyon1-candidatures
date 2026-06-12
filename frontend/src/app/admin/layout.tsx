"use client"

import { type ReactNode } from "react"
import { AdminLayout } from "@/components/AdminLayout"
import { AdminGuard } from "@/components/RouteGuard"

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <AdminLayout>{children}</AdminLayout>
    </AdminGuard>
  )
}
