"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { PageError } from "@/components/admin/PageError"
import { TableLoading } from "@/components/admin/TableLoading"
import {
  useTypesCandidatures,
  useTypeCandidatureCreate,
  useTypeCandidatureUpdate,
  useTypeCandidatureDelete
} from "@/api"
import { TypeCandidatureFormModal } from "@/components/admin/TypeCandidatureFormModal"
import type { TypeCandidature } from "@/api/types"
import { formatRelativeTime } from "@/lib/utils"

export default function TypesCandidaturesPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useTypesCandidatures({ page })
  const createMutation = useTypeCandidatureCreate()
  const updateMutation = useTypeCandidatureUpdate()
  const deleteMutation = useTypeCandidatureDelete()

  const items = data?.data ?? []
  const meta = data?.meta

  const openCreateModal = () => {
    router.push("/admin/types-candidatures?create=1")
  }

  const openEditModal = (item: TypeCandidature) => {
    router.push(`/admin/types-candidatures?id=${item.id}`)
  }

  const columns: ColumnDef<TypeCandidature>[] = [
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
              onClick={() => router.push(`/admin/types-candidatures?delete=${item.id}`)}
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
    return <PageError title="Types de Candidatures" description="Gérer les types de candidatures" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">Types de Candidatures</h2>
          <p className="text-text-sub dark:text-text-sub-dark">Gérer les types de candidatures (EEF, eCandidat, etc.)</p>
        </div>
        <Button onClick={openCreateModal}>Ajouter</Button>
      </div>

      <DataTable data={items} columns={columns} meta={meta} onPageChange={setPage} />

      <TypeCandidatureFormModal
        items={items}
        createMutation={createMutation}
        updateMutation={updateMutation}
        deleteMutation={deleteMutation}
      />
    </div>
  )
}
