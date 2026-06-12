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
  useSessions,
  useSessionCreate,
  useSessionUpdate,
  useSessionDelete,
  useTypesCandidatures,
  useFormations,
  useUsers
} from "@/api"
import { SessionFormModal } from "@/components/admin/SessionFormModal"
import type { SessionWithRelations } from "@/api/types"
import { formatRelativeTime } from "@/lib/utils"

export default function SessionsPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [typesSearch, setTypesSearch] = useState("")
  const [formationsSearch, setFormationsSearch] = useState("")
  const [usersSearch, setUsersSearch] = useState("")
  const [evaluateursSearch, setEvaluateursSearch] = useState("")

  const { data, isLoading, isError } = useSessions({ page })
  const { data: typesData, isLoading: isLoadingTypes } = useTypesCandidatures({ search: typesSearch })
  const { data: formationsData, isLoading: isLoadingFormations } = useFormations({ search: formationsSearch })
  const { data: usersData, isLoading: isLoadingUsers } = useUsers({ search: usersSearch, role_id: 1 })
  const { data: evaluateursData, isLoading: isLoadingEvaluateurs } = useUsers({
    search: evaluateursSearch,
    role_id: 2
  })
  const createMutation = useSessionCreate()
  const updateMutation = useSessionUpdate()
  const deleteMutation = useSessionDelete()

  const items = data?.data ?? []
  const meta = data?.meta
  const types = typesData?.data ?? []
  const formations = formationsData?.data ?? []
  const users = usersData?.data ?? []
  const evaluateurs = evaluateursData?.data ?? []

  const openCreateModal = () => {
    router.push("/admin/sessions?create=1")
  }

  const openEditModal = (item: SessionWithRelations) => {
    router.push(`/admin/sessions?id=${item.id}`)
  }

  const columns: ColumnDef<SessionWithRelations>[] = [
    {
      accessorKey: "nom",
      header: "Session",
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex flex-col gap-1">
            <p className="text-text-main dark:text-text-main-dark font-medium">{item.nom}</p>
            <p className="text-text-sub dark:text-text-sub-dark text-sm">
              Type: {item.type?.nom || "N/A"} | Formation: {item.formation?.nom || "N/A"}
            </p>
            <p className="text-text-sub dark:text-text-sub-dark text-sm">
              Responsable: {item.responsable ? `${item.responsable.prenom} ${item.responsable.nom}` : "N/A"}
            </p>
            <p className="text-text-sub dark:text-text-sub-dark text-sm">
              Modifié {formatRelativeTime(item.updated_at)}
            </p>
          </div>
        )
      }
    },
    {
      accessorKey: "dates",
      header: "Dates",
      cell: ({ row }) => {
        const item = row.original
        const dateDebut = new Date(item.date_debut)
        const dateFin = new Date(item.date_fin)
        return (
          <div className="flex flex-col gap-1">
            <p className="text-text-main dark:text-text-main-dark text-sm">
              Début: {dateDebut.toLocaleDateString("fr-FR")}
            </p>
            <p className="text-text-main dark:text-text-main-dark text-sm">
              Fin: {dateFin.toLocaleDateString("fr-FR")}
            </p>
          </div>
        )
      }
    },
    {
      accessorKey: "evaluateurs",
      header: "Évaluateurs",
      cell: ({ row }) => {
        const item = row.original
        const count = item.evaluateurs?.length || 0
        return (
          <div className="text-text-main dark:text-text-main-dark">
            {count} évaluateur{count !== 1 ? "s" : ""}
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
              onClick={() => router.push(`/admin/sessions?delete=${item.id}`)}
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
    return <PageError title="Sessions" description="Gérer les sessions de formation" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">Sessions</h2>
          <p className="text-text-sub dark:text-text-sub-dark">Gérer les sessions de formation</p>
        </div>
        <Button onClick={openCreateModal} className="rounded-lg">
          Ajouter
        </Button>
      </div>

      {isLoading ? <TableLoading /> : <DataTable data={items} columns={columns} meta={meta} onPageChange={setPage} />}

      <SessionFormModal
        items={items}
        types={types}
        typesLoading={isLoadingTypes}
        onTypesSearch={setTypesSearch}
        formations={formations}
        formationsLoading={isLoadingFormations}
        onFormationsSearch={setFormationsSearch}
        users={users}
        usersLoading={isLoadingUsers}
        onUsersSearch={setUsersSearch}
        evaluateurs={evaluateurs}
        evaluateursLoading={isLoadingEvaluateurs}
        onEvaluateursSearch={setEvaluateursSearch}
        createMutation={createMutation}
        updateMutation={updateMutation}
        deleteMutation={deleteMutation}
      />
    </div>
  )
}
