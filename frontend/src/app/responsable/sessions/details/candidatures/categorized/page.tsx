"use client"

import { useState, useMemo, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { UserX } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Pagination } from "@/components/ui/pagination"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import {
  SelectableCandidaturesTable,
  CategorieFilters,
  BatchActionBar,
  type Candidature,
  type Evaluator
} from "@/components/candidatures"
import { useBatchSelection } from "@/lib/hooks/useBatchSelection"
import { useResponsableSession, useResponsableCandidatures } from "@/api/hooks/responsable"
import { useCandidatureCategories, useCandidatureEvaluations } from "@/api/hooks/usePublic"
import type { CandidatureListItem, SessionEvaluateur } from "@/api/types"
import { ITEMS_PER_PAGE, DEBOUNCE_DELAY } from "@/lib/constants"
import useDebounce from "@/lib/hooks/useDebounce"

type DecisionFilterValue = number | "all" | "pending"

function transformCandidature(item: CandidatureListItem): Candidature {
  return {
    id: String(item.id),
    apiId: item.id,
    candidateName: item.candidat ? `${item.candidat.prenom} ${item.candidat.nom}` : "Inconnu",
    candidateProgram: item.candidat?.email,
    evaluator: {
      id: item.evaluateur ? String(item.evaluateur.id) : "0",
      name: item.evaluateur ? `${item.evaluateur.prenom} ${item.evaluateur.nom}` : "Non assigné",
      initials: item.evaluateur
        ? `${item.evaluateur.prenom.charAt(0)}${item.evaluateur.nom.charAt(0)}`.toUpperCase()
        : "NA"
    },
    status: item.statut,
    categorieId: item.categorie?.id,
    evaluationId: item.evaluation?.id || null,
    evaluation: item.evaluation
      ? {
          id: item.evaluation.id,
          nom: item.evaluation.nom
        }
      : null
  }
}

function transformEvaluateurs(evaluateurs: SessionEvaluateur[]): Evaluator[] {
  return evaluateurs.map((e) => ({
    id: String(e.id),
    name: `${e.prenom} ${e.nom}`,
    initials: `${e.prenom.charAt(0)}${e.nom.charAt(0)}`.toUpperCase()
  }))
}

function CategorizedContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams.get("sessionId")
  const sessionIdNum = Number(sessionId) || 0

  const { data: sessionData, isLoading: isLoadingSession } = useResponsableSession(sessionIdNum)
  const { data: categories = [] } = useCandidatureCategories()
  const { data: evaluations = [] } = useCandidatureEvaluations()

  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("")
  const [categorieFilter, setCategorieFilter] = useState<number | "all">("all")
  const [decisionFilter, setDecisionFilter] = useState<DecisionFilterValue>("pending")
  const [evaluatorFilter, setEvaluatorFilter] = useState("")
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

  const { data: candidaturesData, isLoading: isLoadingCandidatures } = useResponsableCandidatures({
    session_id: sessionIdNum,
    search: debouncedSearchValue || undefined,
    categorized: true, // Only get candidatures with categorie_id not null
    evaluateur_id: evaluatorFilter ? Number(evaluatorFilter) : undefined,
    categorie_id: categorieFilter !== "all" ? categorieFilter : undefined,
    evaluation_id:
      typeof decisionFilter === "number" ? decisionFilter : decisionFilter === "pending" ? undefined : undefined,
    page: currentPage,
    page_size: ITEMS_PER_PAGE.DEFAULT
  })

  const sessionName = sessionData?.data?.nom || "Session"
  const evaluateurs = sessionData?.data?.evaluateurs || []

  // Transform API data to component format
  const allCandidatures = useMemo(() => {
    return (candidaturesData?.data || []).map(transformCandidature)
  }, [candidaturesData])

  // Client-side filter for pending decisions (evaluation_id is null) when needed
  const candidatures = useMemo(() => {
    if (decisionFilter === "pending") {
      return allCandidatures.filter((c) => !c.evaluationId)
    }
    return allCandidatures
  }, [allCandidatures, decisionFilter])

  const total = candidaturesData?.meta?.total || 0
  const totalPages = Math.ceil((decisionFilter === "pending" ? candidatures.length : total) / ITEMS_PER_PAGE.DEFAULT)
  const paginatedCandidatures =
    decisionFilter === "pending"
      ? candidatures.slice((currentPage - 1) * ITEMS_PER_PAGE.DEFAULT, currentPage * ITEMS_PER_PAGE.DEFAULT)
      : candidatures

  const {
    selectedIds,
    isSelected,
    toggleSelection,
    togglePageSelection,
    selectByPredicate,
    clearSelection,
    isPageFullySelected,
    isPagePartiallySelected,
    selectionCount
  } = useBatchSelection({
    items: candidatures,
    getItemId: (c) => c.id,
    pageItems: paginatedCandidatures
  })

  // Count candidatures per category (only those without evaluation)
  const categorieCounts = useMemo(() => {
    const counts: Record<number, number> = {}
    candidatures.forEach((c) => {
      if (c.categorieId && !c.evaluationId) {
        counts[c.categorieId] = (counts[c.categorieId] || 0) + 1
      }
    })
    return counts
  }, [candidatures])

  const handleFilterChange = () => {
    setCurrentPage(1)
  }

  const handleSelectByCategorie = useCallback(
    (categorieId: number) => {
      const idsToSelect = new Set(
        candidatures.filter((c) => c.categorieId === categorieId && !c.evaluationId).map((c) => c.id)
      )
      selectByPredicate((id) => idsToSelect.has(id))
    },
    [candidatures, selectByPredicate]
  )

  const handleBatchDecision = useCallback(
    (evaluationId: number) => {
      // TODO: Implement batch update API call
      console.log("Batch decision evaluationId:", evaluationId, "for IDs:", Array.from(selectedIds))
      clearSelection()
    },
    [selectedIds, clearSelection]
  )

  const handleView = (candidature: Candidature) => {
    router.push(`/responsable/candidatures/evaluate?id=${candidature.apiId}`)
  }

  // Get evaluation counts from API meta
  const evaluationCounts = candidaturesData?.meta?.by_evaluation || {}
  const pendingCount = evaluationCounts["pending"] || 0

  // Helper to get badge variant based on evaluation name
  const getEvaluationVariant = (nom: string): "success" | "danger" | "warning" | "default" => {
    const normalized = nom.toLowerCase()
    if (normalized === "accepté" || normalized === "accepte" || normalized === "admis") {
      return "success"
    }
    if (normalized === "refusé" || normalized === "refuse" || normalized === "rejeté" || normalized === "rejete") {
      return "danger"
    }
    return "default"
  }

  if (!sessionId) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Identifiant de session manquant</p>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col pb-20">
      <PageHeader
        breadcrumbs={[
          { label: "Accueil", href: "/responsable" },
          { label: "Sessions", href: "/responsable/sessions" },
          { label: sessionName, href: `/responsable/sessions/details?sessionId=${sessionId}` },
          { label: "Candidatures", href: `/responsable/sessions/details/candidatures?sessionId=${sessionId}` },
          { label: "Candidats categorises" }
        ]}
        title="Candidats categorises"
        description={`Decisions finales d'admission - ${sessionName}`}
        actions={
          <div className="flex gap-2">
            <Badge variant="warning" className="px-3 py-1 text-sm font-medium">
              En attente: <span className="ml-1 font-bold">{pendingCount}</span>
            </Badge>
            {evaluations.map((evaluation) => {
              const count = evaluationCounts[String(evaluation.id)] || 0
              return (
                <Badge
                  key={evaluation.id}
                  variant={getEvaluationVariant(evaluation.nom)}
                  className="px-3 py-1 text-sm font-medium"
                >
                  {evaluation.nom}: <span className="ml-1 font-bold">{count}</span>
                </Badge>
              )
            })}
          </div>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        <CategorieFilters
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          categorieFilter={categorieFilter}
          onCategorieFilterChange={(value) => {
            setCategorieFilter(value)
            handleFilterChange()
          }}
          decisionFilter={decisionFilter}
          onDecisionFilterChange={(value) => {
            setDecisionFilter(value)
            handleFilterChange()
          }}
          evaluatorFilter={evaluatorFilter}
          onEvaluatorFilterChange={(value) => {
            setEvaluatorFilter(value)
            handleFilterChange()
          }}
          evaluators={transformEvaluateurs(evaluateurs)}
          categories={categories}
          evaluations={evaluations}
        />

        {isLoadingSession || isLoadingCandidatures ? (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <div className="space-y-4 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-16" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="mt-2 h-3 w-32" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : candidatures.length === 0 ? (
          <EmptyState
            icon={UserX}
            title="Aucun candidat categorise"
            description="Aucun candidat ne correspond a vos criteres. Modifiez vos filtres."
          />
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <SelectableCandidaturesTable
              candidatures={paginatedCandidatures}
              isSelected={isSelected}
              onToggleSelection={toggleSelection}
              isPageFullySelected={isPageFullySelected}
              isPagePartiallySelected={isPagePartiallySelected}
              onTogglePageSelection={togglePageSelection}
              onView={handleView}
              categories={categories}
              evaluations={evaluations}
            />
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={decisionFilter === "pending" ? candidatures.length : total}
                itemsPerPage={ITEMS_PER_PAGE.DEFAULT}
                onPageChange={setCurrentPage}
                itemLabel="candidats"
              />
            )}
          </div>
        )}
      </div>

      <BatchActionBar
        selectionCount={selectionCount}
        onAdmit={() => {
          const admittedEvaluation = evaluations.find((e) => {
            const n = e.nom.toLowerCase()
            return n === "accepté" || n === "accepte" || n === "admis"
          })
          if (admittedEvaluation) handleBatchDecision(admittedEvaluation.id)
        }}
        onReject={() => {
          const rejectedEvaluation = evaluations.find((e) => {
            const n = e.nom.toLowerCase()
            return n === "refusé" || n === "refuse" || n === "rejeté" || n === "rejete"
          })
          if (rejectedEvaluation) handleBatchDecision(rejectedEvaluation.id)
        }}
        onClearSelection={clearSelection}
        onSelectByCategorie={handleSelectByCategorie}
        categorieCounts={categorieCounts}
        categories={categories}
        isVisible={selectionCount > 0}
      />
    </div>
  )
}

export default function CategorizedPage() {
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
      <CategorizedContent />
    </Suspense>
  )
}
