"use client"

import { useState, useMemo, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { UserX, Download } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/ui/pagination"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { CandidaturesFilters, CandidaturesTable, type Candidature, type Evaluator } from "@/components/candidatures"
import { useEvaluateurSession, useEvaluateurCandidatures } from "@/api/hooks/evaluateur"
import { useCandidatureCategories, useCandidatureStatuts } from "@/api/hooks/usePublic"
import type { CandidatureListItem } from "@/api/types"
import { ITEMS_PER_PAGE, DEBOUNCE_DELAY } from "@/lib/constants"
import useDebounce from "@/lib/hooks/useDebounce"

// Transform API candidature to component format
function transformCandidatureData(apiCandidature: CandidatureListItem): Candidature {
  const evaluator: Evaluator | undefined = apiCandidature.evaluateur
    ? {
        id: String(apiCandidature.evaluateur.id),
        name: `${apiCandidature.evaluateur.prenom} ${apiCandidature.evaluateur.nom}`,
        initials:
          `${apiCandidature.evaluateur.prenom?.charAt(0) || ""}${apiCandidature.evaluateur.nom?.charAt(0) || ""}`.toUpperCase()
      }
    : undefined

  // Map statut to status (statut names from StatutsSeeder: en_attente, en_cours, categorisee, evaluee)
  const statusMap: Record<string, string> = {
    en_attente: "pending",
    en_cours: "in_progress",
    categorisee: "categorized",
    evaluee: "categorized"
  }
  const statutNom = apiCandidature.statut?.nom?.toLowerCase() || "en_attente"
  const status: string = statusMap[statutNom] || "pending"

  return {
    id: String(apiCandidature.id),
    apiId: apiCandidature.id,
    candidateName: apiCandidature.candidat
      ? `${apiCandidature.candidat.prenom} ${apiCandidature.candidat.nom}`
      : "Inconnu",
    candidateProgram: apiCandidature.session?.nom || "N/A",
    evaluator,
    status: apiCandidature.statut,
    categorieId: apiCandidature.categorie?.id,
    evaluationId: apiCandidature.evaluation?.id || null,
    evaluation: apiCandidature.evaluation
      ? {
          id: apiCandidature.evaluation.id,
          nom: apiCandidature.evaluation.nom
        }
      : null
  }
}

function SessionCandidaturesContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("sessionId")
  const router = useRouter()

  const { data: sessionData, isLoading: isLoadingSession } = useEvaluateurSession(Number(sessionId) || 0)

  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("")
  const [statusFilter, setStatusFilter] = useState<number | "all">("all")
  const [categoryFilter, setCategoryFilter] = useState<number | "">("")
  const [currentPage, setCurrentPage] = useState(1)

  const debouncedSetSearch = useMemo(
    () =>
      useDebounce((value: string) => {
        setDebouncedSearchValue(value)
        setCurrentPage(1)
      }, DEBOUNCE_DELAY.SEARCH),
    []
  )

  const { data: candidaturesData, isLoading: isLoadingCandidatures } = useEvaluateurCandidatures({
    session_id: Number(sessionId) || undefined,
    search: debouncedSearchValue || undefined,
    categorie_id: categoryFilter !== "" ? categoryFilter : undefined,
    statut_id: statusFilter !== "all" ? statusFilter : undefined,
    page: currentPage,
    page_size: ITEMS_PER_PAGE.DEFAULT
  })

  const { data: categoriesData } = useCandidatureCategories()
  const { data: statutsData } = useCandidatureStatuts()

  const sessionName = sessionData?.data?.nom || "Session"
  const categories = categoriesData || []

  const candidatures = useMemo(() => {
    return (candidaturesData?.data || []).map(transformCandidatureData)
  }, [candidaturesData])

  const total = candidaturesData?.meta?.total || 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE.DEFAULT)

  const pendingCount = candidaturesData?.meta?.totalPending || 0

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleSearchChange = (value: string) => {
    setSearchValue(value)
    debouncedSetSearch(undefined, value)
  }

  const handleView = (candidature: Candidature) => {
    router.push(`/evaluateur/candidatures/evaluate?id=${candidature.apiId}`)
  }

  const handleFilterChange = () => {
    setCurrentPage(1)
  }

  if (!sessionId) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Identifiant de session manquant</p>
      </div>
    )
  }

  const isLoading = isLoadingSession || isLoadingCandidatures

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Accueil", href: "/evaluateur" },
          { label: "Mes sessions", href: "/evaluateur/candidatures" },
          { label: sessionName }
        ]}
        title="Mes candidatures"
        description={`${sessionName} - ${pendingCount} candidatures en attente d'évaluation`}
        actions={
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1 text-sm font-medium">
              Total: <span className="text-foreground ml-1 font-bold">{total}</span>
            </Badge>
          </div>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        <CandidaturesFilters
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={(value) => {
            setStatusFilter(value)
            handleFilterChange()
          }}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={(value) => {
            setCategoryFilter(value)
            handleFilterChange()
          }}
          categories={categories}
          statuses={statutsData || []}
        />

        {isLoading ? (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <div className="space-y-4 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-16" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="mt-2 h-3 w-32" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : candidatures.length === 0 ? (
          <EmptyState
            icon={UserX}
            title="Aucune candidature trouvée"
            description="Aucune candidature ne correspond à vos critères de recherche. Essayez de modifier vos filtres."
          />
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <CandidaturesTable
              candidatures={candidatures}
              showEvaluator={false}
              showCategory={true}
              categories={categories}
              onView={handleView}
            />
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={total}
                itemsPerPage={ITEMS_PER_PAGE.DEFAULT}
                onPageChange={handlePageChange}
                itemLabel="candidatures"
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function EvaluateurSessionCandidaturesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-col">
          <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      }
    >
      <SessionCandidaturesContent />
    </Suspense>
  )
}
