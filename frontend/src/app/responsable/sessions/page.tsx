"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Plus, FolderX } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/ui/pagination"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/PageHeader"
import { SessionsFilters, SessionsListTable, type Session, type SessionType } from "@/components/sessions"
import { useResponsableSessions, useResponsableSessionDelete } from "@/api/hooks/responsable"
import type { SessionWithRelations } from "@/api/types"
import { ITEMS_PER_PAGE, DEBOUNCE_DELAY } from "@/lib/constants"
import { Skeleton } from "@/components/ui/skeleton"
import useDebounce from "@/lib/hooks/useDebounce"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog"

function transformSessionData(apiSession: SessionWithRelations): Session {
  const startDate = new Date(apiSession.date_debut)
  const endDate = new Date(apiSession.date_fin)
  const now = new Date()

  const isDeadlinePassed = endDate < now
  const daysUntilDeadline = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const isDeadlineUrgent = !isDeadlinePassed && daysUntilDeadline <= 14

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
  }

  const year = `${startDate.getFullYear()}-${endDate.getFullYear()}`

  // Map backend type names to frontend type keys
  const typeNameMap: Record<string, SessionType> = {
    eef: "eef",
    ecandidat: "ecandidats",
    ecandidats: "ecandidats"
  }
  const typeName = apiSession.type?.nom?.toLowerCase() || "eef"
  const type = typeNameMap[typeName] || "eef"

  return {
    id: String(apiSession.id),
    name: apiSession.nom,
    subtitle: apiSession.formation?.nom,
    type,
    year,
    startDate: formatDate(startDate),
    deadline: formatDate(endDate),
    isDeadlineUrgent,
    isDeadlinePassed,
    candidaturesCount: apiSession.candidatures_count
  }
}

export default function SessionsPage() {
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("")
  const [typeFilter, setTypeFilter] = useState<number | "">("")
  const [currentPage, setCurrentPage] = useState(1)
  const [sessionToDelete, setSessionToDelete] = useState<Session | null>(null)

  const debouncedSetSearch = useMemo(
    () =>
      useDebounce((value: string) => {
        setDebouncedSearchValue(value)
        setCurrentPage(1)
      }, DEBOUNCE_DELAY.SEARCH),
    []
  )

  const handleSearchChange = (value: string) => {
    setSearchValue(value)
    debouncedSetSearch(undefined, value)
  }

  const { data, isLoading, error } = useResponsableSessions({
    page: currentPage,
    page_size: ITEMS_PER_PAGE.SESSIONS,
    search: debouncedSearchValue || undefined,
    type_id: typeFilter || undefined
  })

  const { mutate: deleteSession, isPending: isDeleting } = useResponsableSessionDelete()

  const sessions = data?.data?.map(transformSessionData) || []
  const total = data?.meta?.total || 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE.SESSIONS)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleDelete = (session: Session) => {
    setSessionToDelete(session)
  }

  const confirmDelete = () => {
    if (sessionToDelete) {
      deleteSession(Number(sessionToDelete.id), {
        onSuccess: () => {
          setSessionToDelete(null)
        }
      })
    }
  }

  const handleFilterChange = () => {
    setCurrentPage(1)
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: "Sessions" }]}
        title="Sessions d'évaluation"
        description="Gérez les sessions d'évaluation actives et passées. Suivez les dates limites de soumission, configurez les types de session et supervisez les candidatures."
        actions={
          <Link href="/responsable/sessions/create">
            <Button className="shadow-primary/20 shadow-lg">
              <Plus className="h-5 w-5" />
              <span>Nouvelle session</span>
            </Button>
          </Link>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        <SessionsFilters
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          typeFilter={typeFilter}
          onTypeFilterChange={(value) => {
            setTypeFilter(value)
            handleFilterChange()
          }}
        />

        {isLoading ? (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <div className="space-y-4 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-destructive">Erreur lors du chargement des sessions</p>
          </div>
        ) : sessions.length === 0 ? (
          <EmptyState
            icon={FolderX}
            title="Aucune session trouvée"
            description="Commencez par créer une nouvelle session d'évaluation pour l'année académique à venir."
            action={
              <Link href="/responsable/sessions/create">
                <Button variant="outline" className="text-primary">
                  <Plus className="h-4 w-4" />
                  <span>Créer une session</span>
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <SessionsListTable sessions={sessions} onDelete={handleDelete} />
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={total}
                itemsPerPage={ITEMS_PER_PAGE.SESSIONS}
                onPageChange={handlePageChange}
                itemLabel="sessions"
              />
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={sessionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setSessionToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer la session "{sessionToDelete?.name}" ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              loading={isDeleting}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
