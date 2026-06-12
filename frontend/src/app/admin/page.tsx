"use client"

import { AdminGuard } from "@/components/RouteGuard"

function AdminDashboardContent() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-text-main dark:text-text-main-dark text-3xl font-bold">Administration</h1>
        <p className="text-text-sub dark:text-text-sub-dark mt-2">
          Sélectionnez une section dans la barre latérale pour commencer
        </p>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  return (
    <AdminGuard>
      <AdminDashboardContent />
    </AdminGuard>
  )
}
