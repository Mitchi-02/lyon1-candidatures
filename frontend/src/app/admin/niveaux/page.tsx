"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { PageError } from "@/components/admin/PageError"
import { TableLoading } from "@/components/admin/TableLoading"
import { useNiveaux, useNiveauCreate, useNiveauUpdate, useNiveauDelete } from "@/api"
import { NiveauFormModal } from "@/components/admin/NiveauFormModal"
import type { Niveau } from "@/api/types"
import { formatRelativeTime } from "@/lib/utils"

export default function NiveauxPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useNiveaux({ page })
  const createMutation = useNiveauCreate()
  const updateMutation = useNiveauUpdate()
  const deleteMutation = useNiveauDelete()

  const items = data?.data ?? []
  const meta = data?.meta

  const openCreateModal = () => {
    router.push("/admin/niveaux?create=1")
  }

  const openEditModal = (item: Niveau) => {
    router.push(`/admin/niveaux?id=${item.id}`)
  }

  const columns: ColumnDef<Niveau>[] = [
    {
      accessorKey: "nom",
      header: "Nom",
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex flex-col gap-1">
            <p className="text-text-main dark:text-text-main-dark font-medium">{item.nom}</p>
            <p className="text-text-sub dark:text-text-sub-dark text-sm">
              Modifié {formatRelativeTime(item.updated_at)}
            </p>
          </div>
        )
      }
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="icon" onClick={() => openEditModal(item)} className="rounded-lg h-8 w-8">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="destructive"
              size="icon"
              onClick={() => router.push(`/admin/niveaux?delete=${item.id}`)}
              disabled={deleteMutation.isPending}
              className="text-white rounded-lg h-8 w-8"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )
      }
    }
  ]

  if (isLoading) {
    return <TableLoading />
  }

  if (isError) {
    return <PageError title="Niveaux" description="Gérer les niveaux d'études" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">Niveaux</h2>
          <p className="text-text-sub dark:text-text-sub-dark">Gérer les niveaux d'études (Bac+1, Bac+2, etc.)</p>
        </div>
        <Button onClick={openCreateModal}>Ajouter</Button>
      </div>

      <DataTable data={items} columns={columns} meta={meta} onPageChange={setPage} />

      <NiveauFormModal
        items={items}
        createMutation={createMutation}
        updateMutation={updateMutation}
        deleteMutation={deleteMutation}
      />
    </div>
  )
}
