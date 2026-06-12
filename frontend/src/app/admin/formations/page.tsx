"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { PageError } from "@/components/admin/PageError"
import { TableLoading } from "@/components/admin/TableLoading"
import { useFormations, useFormationCreate, useFormationUpdate, useFormationDelete, useNiveaux } from "@/api"
import { FormationFormModal } from "@/components/admin/FormationFormModal"
import type { Formation } from "@/api/types"
import { formatRelativeTime } from "@/lib/utils"

export default function FormationsPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [niveauxSearch, setNiveauxSearch] = useState("")

  const { data, isLoading, isError } = useFormations({ page })
  const { data: niveauxData, isLoading: isLoadingNiveaux } = useNiveaux({ search: niveauxSearch })
  const createMutation = useFormationCreate()
  const updateMutation = useFormationUpdate()
  const deleteMutation = useFormationDelete()

  const items = data?.data ?? []
  const meta = data?.meta
  const niveaux = niveauxData?.data ?? []

  const openCreateModal = () => {
    router.push("/admin/formations?create=1")
  }

  const openEditModal = (item: Formation) => {
    router.push(`/admin/formations?id=${item.id}`)
  }

  const columns: ColumnDef<Formation>[] = [
    {
      accessorKey: "nom",
      header: "Nom",
      cell: ({ row }) => {
        const item = row.original
        const niveau = niveaux.find((n) => n.id === item.niveau_id)
        return (
          <div className="flex flex-col gap-1">
            <p className="text-text-main dark:text-text-main-dark font-medium">{item.nom}</p>
            <p className="text-text-sub dark:text-text-sub-dark text-sm">
              Niveau: {niveau?.nom || `ID ${item.niveau_id}`} | Responsable ID: {item.responsable_id}
            </p>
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
              onClick={() => router.push(`/admin/formations?delete=${item.id}`)}
              disabled={deleteMutation.isPending}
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
    return <PageError title="Formations" description="Gérer les formations disponibles" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">Formations</h2>
          <p className="text-text-sub dark:text-text-sub-dark">Gérer les formations disponibles</p>
        </div>
        <Button onClick={openCreateModal} className="rounded-lg">
          Ajouter
        </Button>
      </div>

      {isLoading ? <TableLoading /> : <DataTable data={items} columns={columns} meta={meta} onPageChange={setPage} />}

      <FormationFormModal
        items={items}
        niveaux={niveaux}
        niveauxLoading={isLoadingNiveaux}
        onNiveauxSearch={setNiveauxSearch}
        createMutation={createMutation}
        updateMutation={updateMutation}
        deleteMutation={deleteMutation}
      />
    </div>
  )
}
