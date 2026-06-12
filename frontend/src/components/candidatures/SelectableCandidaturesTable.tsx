"use client"

import { Eye } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { CategorieBadge } from "./CategorieBadge"
import { FinalDecisionBadge } from "./FinalDecisionBadge"
import type { Candidature } from "./types"
import type { Categorie, Evaluation } from "@/api/types"

interface SelectableCandidaturesTableProps {
  candidatures: Candidature[]
  isSelected: (id: string) => boolean
  onToggleSelection: (id: string) => void
  isPageFullySelected: boolean
  isPagePartiallySelected: boolean
  onTogglePageSelection: () => void
  onView?: (candidature: Candidature) => void
  categories: Categorie[]
  evaluations: Evaluation[]
}

export function SelectableCandidaturesTable({
  candidatures,
  isSelected,
  onToggleSelection,
  isPageFullySelected,
  isPagePartiallySelected,
  onTogglePageSelection,
  onView,
  categories,
  evaluations
}: SelectableCandidaturesTableProps) {
  const getCategorieById = (id: number | undefined) => categories.find((c) => c.id === id)
  const getEvaluationById = (id: number | null | undefined) => (id ? evaluations.find((e) => e.id === id) : undefined)

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-border bg-secondary border-b">
            <th className="w-[5%] px-4 py-4">
              <Checkbox
                checked={isPageFullySelected}
                indeterminate={isPagePartiallySelected}
                onChange={onTogglePageSelection}
                aria-label="Selectionner tous sur cette page"
              />
            </th>
            <th className="text-muted-foreground w-[10%] px-6 py-4 text-xs font-bold tracking-wider uppercase">ID</th>
            <th className="text-muted-foreground w-[22%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Nom du candidat
            </th>
            <th className="text-muted-foreground w-[18%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Evaluateur
            </th>
            <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Catégorie
            </th>
            <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Decision
            </th>
            <th className="text-muted-foreground w-[10%] px-6 py-4 text-right text-xs font-bold tracking-wider uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {candidatures.map((candidature) => {
            const categorie = getCategorieById(candidature.categorieId)
            const evaluation = getEvaluationById(candidature.evaluationId)

            return (
              <tr
                key={candidature.id}
                className={cn(
                  "group transition-colors",
                  isSelected(candidature.id) ? "bg-primary/5" : "hover:bg-secondary/50"
                )}
              >
                <td className="px-4 py-4">
                  <Checkbox
                    checked={isSelected(candidature.id)}
                    onChange={() => onToggleSelection(candidature.id)}
                    aria-label={`Selectionner ${candidature.candidateName}`}
                  />
                </td>
                <td className="text-muted-foreground px-6 py-4 font-mono text-sm">{candidature.id}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-foreground text-sm font-semibold">{candidature.candidateName}</span>
                    {candidature.candidateProgram && (
                      <span className="text-muted-foreground text-xs">{candidature.candidateProgram}</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={candidature.evaluator?.avatar}
                      fallback={candidature.evaluator?.initials ?? "NA"}
                      size="md"
                    />
                    <span className="text-foreground text-sm font-medium">{candidature.evaluator?.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">{categorie && <CategorieBadge categorie={categorie} />}</td>
                <td className="px-6 py-4">
                  {evaluation ? (
                    <FinalDecisionBadge evaluation={evaluation} />
                  ) : (
                    <span className="text-muted-foreground text-sm">—</span>
                  )}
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
