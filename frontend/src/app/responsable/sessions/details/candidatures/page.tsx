"use client"

import { useState, useMemo, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { UserX, CheckSquare, Download, Shuffle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/ui/pagination"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import {
  CandidaturesFilters,
  CandidaturesTable,
  DistributeDialog,
  type Candidature,
  type Evaluator
} from "@/components/candidatures"
import {
  useResponsableSession,
  useResponsableCandidatures,
  useResponsableCandidatureStats,
  useResponsableCandidatureUpdate,
  useResponsableCandidatureDistribute
} from "@/api/hooks/responsable"
import { useCandidatureCategories, useCandidatureStatuts } from "@/api/hooks/usePublic"
import type { CandidatureListItem, SessionEvaluateur } from "@/api/types"
import { ITEMS_PER_PAGE, DEBOUNCE_DELAY } from "@/lib/constants"
import useDebounce from "@/lib/hooks/useDebounce"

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

function CandidaturesContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams.get("sessionId")
  const sessionIdNum = Number(sessionId) || 0

  const { data: sessionData, isLoading: isLoadingSession } = useResponsableSession(sessionIdNum)

  const [distributeDialogOpen, setDistributeDialogOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("")
  const [statusFilter, setStatusFilter] = useState<number | "all">("all")
  const [categoryFilter, setCategoryFilter] = useState<number | "">("")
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
    evaluateur_id: evaluatorFilter ? Number(evaluatorFilter) : undefined,
    statut_id: statusFilter !== "all" ? statusFilter : undefined,
    categorie_id: categoryFilter !== "" ? categoryFilter : undefined,
    page: currentPage,
    page_size: ITEMS_PER_PAGE.DEFAULT
  })

  const { data: statsData } = useResponsableCandidatureStats(sessionIdNum)
  const { data: categoriesData } = useCandidatureCategories()
  const { data: statutsData } = useCandidatureStatuts()

  const sessionName = sessionData?.data?.nom || "Session"
  const evaluateurs = sessionData?.data?.evaluateurs || []
  const categories = categoriesData || []

  // Transform API data to component format
  const candidatures = useMemo(() => {
    return (candidaturesData?.data || []).map(transformCandidature)
  }, [candidaturesData])

  const total = candidaturesData?.meta?.total || 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE.DEFAULT)

  const totalCount = statsData?.data?.total || total
  const categorizedCount = statsData?.data?.categorized || 0

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleView = (candidature: Candidature) => {
    router.push(`/responsable/candidatures/evaluate?id=${candidature.apiId}`)
  }

  const updateMutation = useResponsableCandidatureUpdate()
  const distributeMutation = useResponsableCandidatureDistribute()

  const handleEvaluatorChange = (candidatureId: number, evaluateurId: number) => {
    updateMutation.mutate({ id: candidatureId, payload: { evaluateur_id: evaluateurId } })
  }

  const handleDistribute = (distribution: { evaluateur_id: number; count: number }[], mode: "unassigned" | "all") => {
    distributeMutation.mutate(
      { session_id: sessionIdNum, distribution, mode },
      { onSuccess: () => setDistributeDialogOpen(false) }
    )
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
          { label: "Accueil", href: "/responsable" },
          { label: "Sessions", href: "/responsable/sessions" },
          { label: sessionName, href: `/responsable/sessions/details?sessionId=${sessionId}` },
          { label: "Candidatures" }
        ]}
        title="Vue d'ensemble des candidatures"
        description={`${sessionName}`}
        actions={
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1 text-sm font-medium">
              Total: <span className="text-foreground ml-1 font-bold">{totalCount}</span>
            </Badge>
            {evaluateurs.length > 0 && (
              <Button variant="outline" onClick={() => setDistributeDialogOpen(true)}>
                <Shuffle className="h-4 w-4" />
                <span>Distribuer</span>
              </Button>
            )}
            <Link href={`/responsable/sessions/details/candidatures/categorized?sessionId=${sessionId}`}>
              <Button className="shadow-primary/20 gap-2 shadow-lg">
                <CheckSquare className="h-4 w-4" />
                <span>Decisions finales</span>
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">{categorizedCount}</span>
              </Button>
            </Link>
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
          evaluatorFilter={evaluatorFilter}
          onEvaluatorFilterChange={(value) => {
            setEvaluatorFilter(value)
            handleFilterChange()
          }}
          evaluators={transformEvaluateurs(evaluateurs)}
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
                  <Skeleton className="h-8 w-8 rounded-full" />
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
              showVerdict={false}
              showEvaluator={true}
              showCategory={true}
              showDecision={true}
              categories={categories}
              onView={handleView}
              evaluators={transformEvaluateurs(evaluateurs)}
              onEvaluatorChange={handleEvaluatorChange}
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

      <DistributeDialog
        open={distributeDialogOpen}
        onOpenChange={setDistributeDialogOpen}
        evaluators={transformEvaluateurs(evaluateurs)}
        stats={statsData?.data}
        totalCandidatures={totalCount}
        onDistribute={handleDistribute}
        isPending={distributeMutation.isPending}
      />
    </div>
  )
}

export default function CandidaturesPage() {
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
      <CandidaturesContent />
    </Suspense>
  )
}
