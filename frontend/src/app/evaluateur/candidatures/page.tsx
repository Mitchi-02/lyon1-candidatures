"use client"

import { useState, useMemo } from "react"
import { FolderX } from "lucide-react"

import { Pagination } from "@/components/ui/pagination"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/PageHeader"
import { SessionsFilters, EvaluateurSessionsListTable, type SessionType } from "@/components/sessions"
import { useEvaluateurSessions } from "@/api/hooks/evaluateur"
import type { SessionWithRelations } from "@/api/types"
import { ITEMS_PER_PAGE, DEBOUNCE_DELAY } from "@/lib/constants"
import { Skeleton } from "@/components/ui/skeleton"
import useDebounce from "@/lib/hooks/useDebounce"

interface EvaluateurSession {
  id: string
  name: string
  subtitle?: string
  type: SessionType
  startDate: string
  deadline: string
  isDeadlineUrgent?: boolean
  isDeadlinePassed?: boolean
  candidaturesCount?: number
}

function transformSessionData(apiSession: SessionWithRelations): EvaluateurSession {
  const startDate = new Date(apiSession.date_debut)
  const endDate = new Date(apiSession.date_fin)
  const now = new Date()

  const isDeadlinePassed = endDate < now
  const daysUntilDeadline = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const isDeadlineUrgent = !isDeadlinePassed && daysUntilDeadline <= 14

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
  }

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
    startDate: formatDate(startDate),
    deadline: formatDate(endDate),
    isDeadlineUrgent,
    isDeadlinePassed,
    candidaturesCount: apiSession.candidatures_count
  }
}

export default function EvaluateurSessionsPage() {
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("")
  const [typeFilter, setTypeFilter] = useState<number | "">("")
  const [currentPage, setCurrentPage] = useState(1)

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

  const { data, isLoading, error } = useEvaluateurSessions({
    page: currentPage,
    page_size: ITEMS_PER_PAGE.SESSIONS,
    search: debouncedSearchValue || undefined,
    type_id: typeFilter || undefined
  })

  const sessions = data?.data?.map(transformSessionData) || []
  const total = data?.meta?.total || 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE.SESSIONS)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleFilterChange = () => {
    setCurrentPage(1)
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Accueil", href: "/evaluateur" }, { label: "Mes sessions" }]}
        title="Mes sessions d'évaluation"
        description="Consultez les sessions d'évaluation auxquelles vous êtes assigné et accédez aux candidatures à évaluer."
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
            description="Vous n'êtes actuellement assigné à aucune session d'évaluation correspondant à ces critères."
          />
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <EvaluateurSessionsListTable sessions={sessions} />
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
    </div>
  )
}
