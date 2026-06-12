"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable } from "@/components/ui/data-table"
import { PageError } from "@/components/admin/PageError"
import { TableLoading } from "@/components/admin/TableLoading"
import { useUsers, useRoles } from "@/api"
import { UserFormModal } from "@/components/admin/UserFormModal"
import type { User } from "@/api/types"

export default function UsersPage() {
  const router = useRouter()
  const [selectedRoleId, setSelectedRoleId] = useState<number | undefined>(undefined)
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useUsers({ page, role_id: selectedRoleId })
  const { data: rolesData, isLoading: isLoadingRoles } = useRoles()
  const users = data?.data ?? []
  const meta = data?.meta
  const roles = rolesData?.data ?? []

  const handleUserClick = (userId: number) => {
    router.push(`/admin/users?id=${userId}`)
  }

  const handleCreateUser = () => {
    router.push("/admin/users?create=1")
  }

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "nom",
      header: "Nom",
      cell: ({ row }) => {
        const user = row.original
        return (
          <p className="text-text-main dark:text-text-main-dark font-medium">
            {user.prenom} {user.nom}
          </p>
        )
      }
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => <p className="text-text-sub dark:text-text-sub-dark text-sm">{row.getValue("email")}</p>
    },
    {
      accessorKey: "role",
      header: () => <div className="text-center">Rôle</div>,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="text-center">
            <span className="bg-primary/10 text-primary inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize">
              {user.role.nom}
            </span>
          </div>
        )
      }
    },
    {
      id: "actions",
      header: () => <div className="text-center">Actions</div>,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="icon" onClick={() => handleUserClick(user.id)} className="rounded-lg h-8 w-8">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="destructive"
              size="icon"
              onClick={() => router.push(`/admin/users?delete=${user.id}`)}
              className="rounded-lg text-white h-8 w-8"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )
      }
    }
  ]

  if (isError) {
    return <PageError title="Gestion des Utilisateurs" description="Voir et gérer les utilisateurs du système" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">Gestion des Utilisateurs</h2>
          <p className="text-text-sub dark:text-text-sub-dark">Voir et gérer les utilisateurs du système</p>
        </div>
        <Button onClick={handleCreateUser}>Ajouter</Button>
      </div>

      {/* Role Filter */}
      <Card className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark">
        <CardHeader>
          <CardTitle>Filtrer par rôle</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            variant={selectedRoleId === undefined ? "default" : "outline"}
            onClick={() => setSelectedRoleId(undefined)}
            disabled={isLoadingRoles}
          >
            Tous les utilisateurs
          </Button>
          {roles.map((role) => (
            <Button
              key={role.id}
              variant={selectedRoleId === role.id ? "default" : "outline"}
              onClick={() => setSelectedRoleId(role.id)}
              disabled={isLoadingRoles}
            >
              {role.nom.charAt(0).toUpperCase() + role.nom.slice(1)}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Users List */}
      {isLoading ? <TableLoading /> : <DataTable data={users} columns={columns} meta={meta} onPageChange={setPage} />}

      <UserFormModal />
    </div>
  )
}
