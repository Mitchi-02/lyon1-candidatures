"use client"

import { AdminGuard } from "@/components/RouteGuard"
import { ProfileForm } from "@/components/ProfileForm"

function AdminProfileContent() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-text-main dark:text-text-main-dark text-3xl font-bold">Mon Profil</h1>
        <p className="text-text-sub dark:text-text-sub-dark mt-2">
          Gérez vos informations personnelles et votre mot de passe
        </p>
      </div>
      <ProfileForm />
    </div>
  )
}

export default function AdminProfilePage() {
  return (
    <AdminGuard>
      <AdminProfileContent />
    </AdminGuard>
  )
}
