"use client"

import { Eye } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
// import { VerdictBadge } from "@/components/candidatures/VerdictBadge"
import type { HistoriqueCandidatureItem } from "@/api/types"

interface HistoriqueCandidaturesTableProps {
  candidatures: HistoriqueCandidatureItem[]
  onView?: (candidature: HistoriqueCandidatureItem) => void
}

const typeConfig: Record<string, { label: string; variant: "info" | "purple" }> = {
  eef: { label: "EEF", variant: "info" },
  ecandidat: { label: "eCandidats", variant: "purple" },
  ecandidats: { label: "eCandidats", variant: "purple" }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })
}

function getEvaluationBadge(nom: string) {
  const normalized = nom.toLowerCase()
  if (normalized === "accepté" || normalized === "accepte") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400">
        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
        Accepté
      </span>
    )
  }
  if (normalized === "refusé" || normalized === "refuse") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        Refusé
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
      {nom}
    </span>
  )
}

function getCategoryBadge(nom: string) {
  const normalized = nom.toLowerCase()
  if (normalized.includes("oui++")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        {nom}
      </span>
    )
  }
  if (normalized === "oui") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400">
        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
        {nom}
      </span>
    )
  }
  if (normalized.includes("peut")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        {nom}
      </span>
    )
  }
  if (normalized === "non") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        {nom}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
      {nom}
    </span>
  )
}

export function HistoriqueCandidaturesTable({ candidatures, onView }: HistoriqueCandidaturesTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-border bg-secondary border-b">
            <th className="text-muted-foreground w-[20%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Candidat
            </th>
            <th className="text-muted-foreground w-[22%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Session
            </th>
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-xs font-bold tracking-wider uppercase">Type</th>
            <th className="text-muted-foreground w-[14%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Catégorie
            </th>
            <th className="text-muted-foreground w-[14%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Évaluation
            </th>
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-xs font-bold tracking-wider uppercase">Date</th>
            <th className="text-muted-foreground w-[6%] px-6 py-4 text-right text-xs font-bold tracking-wider uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {candidatures.map((candidature) => {
            const typeName = candidature.session?.type?.nom?.toLowerCase() || "eef"
            const config = typeConfig[typeName] || typeConfig.eef

            return (
              <tr key={candidature.id} className="group hover:bg-secondary/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-foreground text-sm font-semibold">
                      {candidature.candidat ? `${candidature.candidat.nom} ${candidature.candidat.prenom}` : "N/A"}
                    </span>
                    {candidature.id_externe && (
                      <span className="text-muted-foreground text-xs">{candidature.id_externe}</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-foreground text-sm font-medium">{candidature.session?.nom || "N/A"}</span>
                    {candidature.session?.date_debut && (
                      <span className="text-muted-foreground text-xs">
                        {formatDate(candidature.session.date_debut)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge variant={config.variant} className="border">
                    {config.label}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  {candidature.categorie ? (
                    getCategoryBadge(candidature.categorie.nom)
                  ) : (
                    <span className="text-muted-foreground text-sm">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {candidature.evaluation ? (
                    getEvaluationBadge(candidature.evaluation.nom)
                  ) : (
                    <span className="text-muted-foreground text-sm">-</span>
                  )}
                </td>
                <td className="text-muted-foreground px-6 py-4 text-sm">
                  {candidature.treated_at ? formatDate(candidature.treated_at) : "-"}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:bg-primary/10 hover:text-primary h-8 w-8"
                      onClick={() => onView?.(candidature)}
                      title="Voir le dossier"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
