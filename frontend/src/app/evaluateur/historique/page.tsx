"use client"

import { useState, useMemo } from "react"
import { FolderX, GraduationCap } from "lucide-react"

import { Pagination } from "@/components/ui/pagination"
import { EmptyState } from "@/components/ui/empty-state"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/PageHeader"
import {
  HistoriqueTabToggle,
  HistoriqueCandidaturesFilters,
  HistoriqueCandidaturesTable,
  UniversiteStatsFilters,
  UniversiteStatsTable,
  UniversiteCandidaturesDialog,
  type HistoriqueTab,
  type ScopeFilter
} from "@/components/historique"

import { useHistoriqueCandidatures, useUniversiteStats, useEvaluateurSessions } from "@/api/hooks/evaluateur"
import { useCandidatureCategories, useCandidatureEvaluations } from "@/api/hooks/usePublic"
import { ITEMS_PER_PAGE, DEBOUNCE_DELAY } from "@/lib/constants"
import useDebounce from "@/lib/hooks/useDebounce"
import type { UniversiteStatsItem, HistoriqueCandidatureItem } from "@/api/types"

export default function HistoriquePage() {
  // Tab state
  const [activeTab, setActiveTab] = useState<HistoriqueTab>("candidatures")

  // Candidatures tab state
  const [candidaturesSearch, setCandidaturesSearch] = useState("")
  const [debouncedCandidaturesSearch, setDebouncedCandidaturesSearch] = useState("")
  const [candidaturesSessionFilter, setCandidaturesSessionFilter] = useState<number | "">("")
  const [candidaturesCategorieFilter, setCandidaturesCategorieFilter] = useState<number | "">("")
  const [candidaturesEvaluationFilter, setCandidaturesEvaluationFilter] = useState<number | "">("")
  const [candidaturesYearFilter, setCandidaturesYearFilter] = useState("")
  const [candidaturesPage, setCandidaturesPage] = useState(1)

  // Universites tab state
  const [universitesSearch, setUniversitesSearch] = useState("")
  const [debouncedUniversitesSearch, setDebouncedUniversitesSearch] = useState("")
  const [universitesScopeFilter, setUniversitesScopeFilter] = useState<ScopeFilter>("self")
  const [universitesSessionFilter, setUniversitesSessionFilter] = useState<number | "">("")
  const [universitesYearFilter, setUniversitesYearFilter] = useState("")
  const [universitesPage, setUniversitesPage] = useState(1)

  // Dialog state
  const [selectedUniversite, setSelectedUniversite] = useState<UniversiteStatsItem | null>(null)

  // Debounced search handlers
  const debouncedSetCandidaturesSearch = useMemo(
    () =>
      useDebounce((value: string) => {
        setDebouncedCandidaturesSearch(value)
        setCandidaturesPage(1)
      }, DEBOUNCE_DELAY.SEARCH),
    []
  )

  const debouncedSetUniversitesSearch = useMemo(
    () =>
      useDebounce((value: string) => {
        setDebouncedUniversitesSearch(value)
        setUniversitesPage(1)
      }, DEBOUNCE_DELAY.SEARCH),
    []
  )

  const handleCandidaturesSearchChange = (value: string) => {
    setCandidaturesSearch(value)
    debouncedSetCandidaturesSearch(undefined, value)
  }

  const handleUniversitesSearchChange = (value: string) => {
    setUniversitesSearch(value)
    debouncedSetUniversitesSearch(undefined, value)
  }

  // Data fetching
  const { data: sessionsData } = useEvaluateurSessions({ page_size: 100 })
  const { data: categoriesData } = useCandidatureCategories()
  const { data: evaluationsData } = useCandidatureEvaluations()

  const sessions = sessionsData?.data || []
  const categories = categoriesData || []
  const evaluations = evaluationsData || []

  // Candidatures data
  const {
    data: candidaturesData,
    isLoading: candidaturesLoading,
    error: candidaturesError
  } = useHistoriqueCandidatures({
    page: candidaturesPage,
    page_size: ITEMS_PER_PAGE.DEFAULT,
    search: debouncedCandidaturesSearch || undefined,
    session_id: candidaturesSessionFilter || undefined,
    categorie_id: candidaturesCategorieFilter || undefined,
    evaluation_id: candidaturesEvaluationFilter || undefined,
    year: candidaturesYearFilter || undefined
  })

  const candidatures = candidaturesData?.data || []
  const candidaturesTotal = candidaturesData?.meta?.total || 0
  const candidaturesTotalPages = Math.ceil(candidaturesTotal / ITEMS_PER_PAGE.DEFAULT)

  // Universites data
  const {
    data: universitesData,
    isLoading: universitesLoading,
    error: universitesError
  } = useUniversiteStats({
    page: universitesPage,
    page_size: ITEMS_PER_PAGE.DEFAULT,
    search: debouncedUniversitesSearch || undefined,
    scope: universitesScopeFilter,
    session_id: universitesSessionFilter || undefined,
    year: universitesYearFilter || undefined
  })

  const universites = universitesData?.data || []
  const universitesAggregates = universitesData?.aggregates
  const universitesTotal = universitesData?.meta?.total || 0
  const universitesTotalPages = Math.ceil(universitesTotal / ITEMS_PER_PAGE.DEFAULT)

  // Handlers
  const handleCandidatureView = (candidature: HistoriqueCandidatureItem) => {
    // Navigate to candidature detail page
    window.location.href = `/evaluateur/candidatures/session?sessionId=${candidature.session?.id}&candidatureId=${candidature.id}`
  }

  const handleUniversiteClick = (universite: UniversiteStatsItem) => {
    setSelectedUniversite(universite)
  }

  const handleCloseUniversiteDialog = () => {
    setSelectedUniversite(null)
  }

  const handleCandidaturesFilterChange = () => {
    setCandidaturesPage(1)
  }

  const handleUniversitesFilterChange = () => {
    setUniversitesPage(1)
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Accueil", href: "/evaluateur" }, { label: "Historique" }]}
        title="Historique"
        description="Consultez l'historique de vos évaluations et les données statistiques des universités."
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        {/* Tab Toggle */}
        <HistoriqueTabToggle value={activeTab} onChange={setActiveTab} />

        {/* Candidatures Tab Content */}
        {activeTab === "candidatures" && (
          <>
            <HistoriqueCandidaturesFilters
              searchValue={candidaturesSearch}
              onSearchChange={handleCandidaturesSearchChange}
              sessionFilter={candidaturesSessionFilter}
              onSessionFilterChange={(value) => {
                setCandidaturesSessionFilter(value)
                handleCandidaturesFilterChange()
              }}
              categorieFilter={candidaturesCategorieFilter}
              onCategorieFilterChange={(value) => {
                setCandidaturesCategorieFilter(value)
                handleCandidaturesFilterChange()
              }}
              evaluationFilter={candidaturesEvaluationFilter}
              onEvaluationFilterChange={(value) => {
                setCandidaturesEvaluationFilter(value)
                handleCandidaturesFilterChange()
              }}
              yearFilter={candidaturesYearFilter}
              onYearFilterChange={(value) => {
                setCandidaturesYearFilter(value)
                handleCandidaturesFilterChange()
              }}
              sessions={sessions}
              categories={categories}
              evaluations={evaluations}
            />

            {candidaturesLoading ? (
              <div className="border-border bg-card overflow-hidden rounded-xl border">
                <div className="space-y-4 p-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ))}
                </div>
              </div>
            ) : candidaturesError ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-destructive">Erreur lors du chargement des candidatures</p>
              </div>
            ) : candidatures.length === 0 ? (
              <EmptyState
                icon={FolderX}
                title="Aucune candidature traitée"
                description="Vous n'avez pas encore traité de candidatures ou aucune candidature ne correspond à vos critères de recherche."
              />
            ) : (
              <div className="border-border bg-card overflow-hidden rounded-xl border">
                <HistoriqueCandidaturesTable candidatures={candidatures} onView={handleCandidatureView} />
                {candidaturesTotalPages > 1 && (
                  <Pagination
                    currentPage={candidaturesPage}
                    totalPages={candidaturesTotalPages}
                    totalItems={candidaturesTotal}
                    itemsPerPage={ITEMS_PER_PAGE.DEFAULT}
                    onPageChange={setCandidaturesPage}
                    itemLabel="candidatures"
                  />
                )}
              </div>
            )}
          </>
        )}

        {/* Universites Tab Content */}
        {activeTab === "universites" && (
          <>
            <UniversiteStatsFilters
              searchValue={universitesSearch}
              onSearchChange={handleUniversitesSearchChange}
              scopeFilter={universitesScopeFilter}
              onScopeFilterChange={(value) => {
                setUniversitesScopeFilter(value)
                handleUniversitesFilterChange()
              }}
              sessionFilter={universitesSessionFilter}
              onSessionFilterChange={(value) => {
                setUniversitesSessionFilter(value)
                handleUniversitesFilterChange()
              }}
              yearFilter={universitesYearFilter}
              onYearFilterChange={(value) => {
                setUniversitesYearFilter(value)
                handleUniversitesFilterChange()
              }}
              sessions={sessions}
            />

            {universitesLoading ? (
              <div className="border-border bg-card overflow-hidden rounded-xl border">
                <div className="space-y-4 p-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ))}
                </div>
              </div>
            ) : universitesError ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-destructive">Erreur lors du chargement des données</p>
              </div>
            ) : universites.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="Aucune donnée disponible"
                description="Aucune université ne correspond à vos critères de recherche ou vous n'avez pas encore traité de candidatures."
              />
            ) : (
              <div className="border-border bg-card overflow-hidden rounded-xl border">
                <UniversiteStatsTable
                  universites={universites}
                  aggregates={universitesAggregates}
                  onUniversiteClick={handleUniversiteClick}
                />
                {universitesTotalPages > 1 && (
                  <Pagination
                    currentPage={universitesPage}
                    totalPages={universitesTotalPages}
                    totalItems={universitesTotal}
                    itemsPerPage={ITEMS_PER_PAGE.DEFAULT}
                    onPageChange={setUniversitesPage}
                    itemLabel="universités"
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* University Candidatures Dialog */}
      <UniversiteCandidaturesDialog
        universite={selectedUniversite}
        scope={universitesScopeFilter}
        sessionId={universitesSessionFilter || undefined}
        onClose={handleCloseUniversiteDialog}
      />
    </div>
  )
}
