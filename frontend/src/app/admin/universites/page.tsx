"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { PageError } from "@/components/admin/PageError"
import { TableLoading } from "@/components/admin/TableLoading"
import { useUniversites } from "@/api"
import { UniversiteFormModal } from "@/components/admin/UniversiteFormModal"
import type { Universite } from "@/api/types"

export default function UniversitesPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const { data, isLoading, isError } = useUniversites({ page })
  const items = data?.data ?? []
  const meta = data?.meta

  const columns: ColumnDef<Universite>[] = [
    {
      accessorKey: "nom",
      header: "Nom",
      cell: ({ row }) => <p className="text-text-main dark:text-text-main-dark font-medium">{row.getValue("nom")}</p>
    },
    {
      accessorKey: "pays",
      header: "Pays",
      cell: ({ row }) => <p className="text-text-sub dark:text-text-sub-dark text-sm">{row.getValue("pays") || "-"}</p>
    },
    {
      id: "actions",
      header: () => <div className="text-center">Actions</div>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.push(`/admin/universites?id=${item.id}`)}
              className="rounded-lg h-8 w-8"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="destructive"
              size="icon"
              onClick={() => router.push(`/admin/universites?delete=${item.id}`)}
              className="rounded-lg text-white h-8 w-8"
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
    return <PageError title="Universités" description="Gérer les universités partenaires" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">Universités</h2>
          <p className="text-text-sub dark:text-text-sub-dark">Gérer les universités partenaires</p>
        </div>
        <Button onClick={() => router.push("/admin/universites?create=1")} className="rounded-lg">
          Ajouter
        </Button>
      </div>

      <DataTable data={items} columns={columns} meta={meta} onPageChange={setPage} />

      <UniversiteFormModal />
    </div>
  )
}
