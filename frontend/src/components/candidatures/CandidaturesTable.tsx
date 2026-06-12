"use client"

import { useState } from "react"
import { Eye, Check } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { StatusBadge } from "./StatusBadge"
import { CategorieBadge } from "./CategorieBadge"
import type { Candidature, Evaluator } from "./types"
import type { Categorie } from "@/api/types"
import { EVALUATOR_COLORS, EVALUATOR_COLOR_CLASSES } from "@/lib/constants"

interface CandidaturesTableProps {
  candidatures: Candidature[]
  showVerdict?: boolean
  showEvaluator?: boolean
  showCategory?: boolean
  showDecision?: boolean
  onView?: (candidature: Candidature) => void
  categories?: Categorie[]
  evaluators?: Evaluator[]
  onEvaluatorChange?: (candidatureId: number, evaluateurId: number) => void
}

export function CandidaturesTable({
  candidatures,
  showEvaluator = true,
  showCategory = true,
  showDecision = false,
  onView,
  categories = [],
  evaluators,
  onEvaluatorChange
}: CandidaturesTableProps) {
  const [openPopoverId, setOpenPopoverId] = useState<string | null>(null)
  const getCategorieById = (id: number | undefined) => categories.find((c) => c.id === id)
  const isInteractive = !!evaluators && !!onEvaluatorChange

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-border bg-secondary border-b">
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-xs font-bold tracking-wider uppercase">ID</th>
            <th className="text-muted-foreground w-[28%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Nom du candidat
            </th>
            {showEvaluator && (
              <th className="text-muted-foreground w-[18%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
                Evaluateur assigné
              </th>
            )}
            <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Statut
            </th>
            {showCategory && (
              <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
                Catégorie
              </th>
            )}
            {showDecision && (
              <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
                Décision
              </th>
            )}
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-right text-xs font-bold tracking-wider uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {candidatures.map((candidature) => {
            const categorie = getCategorieById(candidature.categorieId)

            return (
              <tr key={candidature.id} className="group hover:bg-secondary/50 transition-colors">
                <td className="text-muted-foreground px-6 py-4 font-mono text-sm">{candidature.id}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-foreground text-sm font-semibold">{candidature.candidateName}</span>
                    {candidature.candidateProgram && (
                      <span className="text-muted-foreground text-xs">{candidature.candidateProgram}</span>
                    )}
                  </div>
                </td>
                {showEvaluator && (
                  <td className="px-6 py-4">
                    {isInteractive ? (
                      <Popover
                        open={openPopoverId === candidature.id}
                        onOpenChange={(open) => setOpenPopoverId(open ? candidature.id : null)}
                      >
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="hover:bg-secondary flex items-center gap-3 rounded-md px-2 py-1 transition-colors cursor-pointer"
                          >
                            {candidature.evaluator ? (
                              <>
                                <Avatar src={candidature.evaluator.avatar} fallback={candidature.evaluator.initials} size="md" />
                                <span className="text-foreground text-sm font-medium">{candidature.evaluator.name}</span>
                              </>
                            ) : (
                              <span className="text-muted-foreground text-sm italic">Non assigné</span>
                            )}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-56 p-1">
                          <div className="flex flex-col">
                            {evaluators.map((ev, idx) => {
                              const isSelected = candidature.evaluator?.id === ev.id
                              const colorKey = EVALUATOR_COLORS[idx % EVALUATOR_COLORS.length]
                              return (
                                <button
                                  key={ev.id}
                                  type="button"
                                  className="hover:bg-secondary flex items-center gap-3 rounded-md px-3 py-2 text-left transition-colors cursor-pointer"
                                  onClick={() => {
                                    onEvaluatorChange(candidature.apiId, Number(ev.id))
                                    setOpenPopoverId(null)
                                  }}
                                >
                                  <Avatar
                                    fallback={ev.initials}
                                    size="sm"
                                    className={EVALUATOR_COLOR_CLASSES[colorKey]}
                                  />
                                  <span className="text-foreground flex-1 text-sm font-medium">{ev.name}</span>
                                  {isSelected && <Check className="text-primary h-4 w-4" />}
                                </button>
                              )
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    ) : candidature.evaluator ? (
                      <div className="flex items-center gap-3">
                        <Avatar src={candidature.evaluator.avatar} fallback={candidature.evaluator.initials} size="md" />
                        <span className="text-foreground text-sm font-medium">{candidature.evaluator.name}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm italic">Non assigné</span>
                    )}
                  </td>
                )}
                <td className="px-6 py-4">
                  <StatusBadge status={candidature.status} />
                </td>
                {showCategory && (
                  <td className="px-6 py-4">
                    {categorie ? (
                      <CategorieBadge categorie={categorie} />
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </td>
                )}
                {showDecision && (
                  <td className="px-6 py-4">
                    {candidature.evaluation ? (
                      <Badge variant="outline" className="font-medium">
                        {candidature.evaluation.nom}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </td>
                )}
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
