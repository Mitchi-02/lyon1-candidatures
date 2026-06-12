"use client"

import { useState } from "react"
import { X, GraduationCap, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pagination } from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
//import { VerdictBadge } from "@/components/candidatures/VerdictBadge"
import { useUniversiteCandidatures } from "@/api/hooks/evaluateur"
import { ITEMS_PER_PAGE } from "@/lib/constants"
import type { UniversiteStatsItem, UniversiteCandidatureItem } from "@/api/types"
import type { ScopeFilter } from "./UniversiteStatsFilters"

interface UniversiteCandidaturesDialogProps {
  universite: UniversiteStatsItem | null
  scope: ScopeFilter
  sessionId?: number
  onClose: () => void
}

function getEvaluationBadge(nom: string) {
  const normalized = nom.toLowerCase()
  if (normalized === "accepté" || normalized === "accepte") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400">
        Accepté
      </span>
    )
  }
  if (normalized === "refusé" || normalized === "refuse") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400">
        Refusé
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
      {nom}
    </span>
  )
}

function getCategoryBadge(nom: string) {
  const normalized = nom.toLowerCase()
  if (normalized.includes("oui++")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
        {nom}
      </span>
    )
  }
  if (normalized === "oui") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400">
        {nom}
      </span>
    )
  }
  if (normalized.includes("peut")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
        {nom}
      </span>
    )
  }
  if (normalized === "non") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400">
        {nom}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
      {nom}
    </span>
  )
}

function CandidatureRow({ candidature }: { candidature: UniversiteCandidatureItem }) {
  return (
    <tr className="border-border hover:bg-secondary/30 border-b transition-colors last:border-0">
      <td className="px-4 py-3">
        <div className="flex flex-col">
          <span className="text-foreground text-sm font-semibold">
            {candidature.candidat ? `${candidature.candidat.nom} ${candidature.candidat.prenom}` : "N/A"}
          </span>
          {candidature.candidat?.email && (
            <span className="text-muted-foreground text-xs">{candidature.candidat.email}</span>
          )}
        </div>
      </td>
      <td className="text-muted-foreground px-4 py-3 text-center text-sm">{candidature.diplome_annee || "-"}</td>
      <td className="px-4 py-3 text-center">
        {candidature.diplome_niveau ? (
          <Badge variant="outline" className="text-xs">
            {candidature.diplome_niveau.nom}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        {candidature.diplome_moyenne ? (
          <span
            className={cn(
              "text-sm font-semibold",
              candidature.diplome_moyenne >= 14
                ? "text-green-600 dark:text-green-400"
                : candidature.diplome_moyenne >= 12
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-foreground"
            )}
          >
            {candidature.diplome_moyenne.toFixed(2)}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        {candidature.categorie ? (
          getCategoryBadge(candidature.categorie.nom)
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        {candidature.evaluation ? (
          getEvaluationBadge(candidature.evaluation.nom)
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </td>
      <td className="px-4 py-3">
        {candidature.evaluateur ? (
          <span className="text-muted-foreground text-xs">
            {candidature.evaluateur.prenom} {candidature.evaluateur.nom}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </td>
    </tr>
  )
}

export function UniversiteCandidaturesDialog({
  universite,
  scope,
  sessionId,
  onClose
}: UniversiteCandidaturesDialogProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading } = useUniversiteCandidatures(
    universite?.universite.id || 0,
    {
      page: currentPage,
      page_size: ITEMS_PER_PAGE.DEFAULT,
      scope,
      session_id: sessionId || undefined
    },
    !!universite
  )

  if (!universite) return null

  const candidatures = data?.data || []
  const total = data?.meta?.total || 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE.DEFAULT)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card border-border flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border shadow-xl">
        {/* Header */}
        <div className="border-border flex items-start justify-between border-b p-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-lg">
                <GraduationCap className="text-primary h-6 w-6" />
              </div>
              <div>
                <h2 className="text-foreground text-xl font-bold">{universite.universite.nom}</h2>
                {universite.universite.pays && (
                  <div className="text-muted-foreground flex items-center gap-1 text-sm">
                    <MapPin className="h-3.5 w-3.5" />
                    {universite.universite.pays}
                  </div>
                )}
              </div>
            </div>
            {/* Stats Summary */}
            <div className="mt-2 flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">Total:</span>
                <Badge variant="outline" className="font-mono">
                  {universite.statistics.candidatures_total}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">Acceptés:</span>
                <Badge
                  variant="outline"
                  className="border-green-200 bg-green-50 font-mono text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  {universite.statistics.candidatures_accepted}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">Taux:</span>
                <Badge variant="outline" className="font-mono">
                  {universite.statistics.acceptance_rate.toFixed(1)}%
                </Badge>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <div className="space-y-4 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : candidatures.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <GraduationCap className="text-muted-foreground mb-4 h-12 w-12" />
              <p className="text-foreground text-lg font-semibold">Aucune candidature</p>
              <p className="text-muted-foreground text-sm">
                Aucune candidature trouvée pour cette université avec les filtres actuels.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="bg-secondary sticky top-0">
                <tr>
                  <th className="text-muted-foreground px-4 py-3 text-xs font-bold tracking-wider uppercase">
                    Candidat
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-center text-xs font-bold tracking-wider uppercase">
                    Année
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-center text-xs font-bold tracking-wider uppercase">
                    Niveau
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-center text-xs font-bold tracking-wider uppercase">
                    Moyenne
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-center text-xs font-bold tracking-wider uppercase">
                    Catégorie
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-center text-xs font-bold tracking-wider uppercase">
                    Évaluation
                  </th>
                  <th className="text-muted-foreground px-4 py-3 text-xs font-bold tracking-wider uppercase">
                    Évaluateur
                  </th>
                </tr>
              </thead>
              <tbody>
                {candidatures.map((candidature) => (
                  <CandidatureRow key={candidature.id} candidature={candidature} />
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer with Pagination */}
        {totalPages > 1 && (
          <div className="border-border border-t">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={total}
              itemsPerPage={ITEMS_PER_PAGE.DEFAULT}
              onPageChange={setCurrentPage}
              itemLabel="candidatures"
            />
          </div>
        )}
      </div>
    </div>
  )
}
