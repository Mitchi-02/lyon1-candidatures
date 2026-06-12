"use client"

import { useState, useMemo } from "react"
import { Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { EVALUATOR_COLORS, EVALUATOR_COLOR_CLASSES } from "@/lib/constants"
import type { Evaluator } from "./types"
import type { CandidatureStats } from "@/api/endpoints/responsable/candidatures"

interface DistributeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  evaluators: Evaluator[]
  stats: CandidatureStats | undefined
  totalCandidatures: number
  onDistribute: (distribution: { evaluateur_id: number; count: number }[], mode: "unassigned" | "all") => void
  isPending?: boolean
}

export function DistributeDialog({
  open,
  onOpenChange,
  evaluators,
  stats,
  totalCandidatures,
  onDistribute,
  isPending = false
}: DistributeDialogProps) {
  const [mode, setMode] = useState<"unassigned" | "all">("all")
  const [counts, setCounts] = useState<Record<string, number>>({})

  const targetTotal = useMemo(() => {
    if (mode === "unassigned") {
      return stats?.unassigned ?? 0
    }
    return totalCandidatures
  }, [mode, stats, totalCandidatures])

  const currentSum = useMemo(
    () => Object.values(counts).reduce((sum, c) => sum + (c || 0), 0),
    [counts]
  )

  const sumExceedsTotal = currentSum > targetTotal
  const targetIsZero = targetTotal === 0
  const noCountsSet = currentSum === 0
  const canSubmit = !isPending && !sumExceedsTotal && !targetIsZero && !noCountsSet

  const validationMessage = useMemo(() => {
    if (targetIsZero) {
      return mode === "unassigned"
        ? "Toutes les candidatures sont déjà assignées."
        : "Aucune candidature dans cette session."
    }
    if (sumExceedsTotal) {
      return `Le total dépasse le nombre de candidatures disponibles (${currentSum} > ${targetTotal}).`
    }
    if (noCountsSet) {
      return "Saisissez le nombre de candidatures à attribuer à chaque évaluateur."
    }
    return null
  }, [targetIsZero, sumExceedsTotal, noCountsSet, currentSum, targetTotal, mode])

  const getEvaluatorCurrentCount = (evaluatorId: string) => {
    const evalStat = stats?.by_evaluateur?.find((e) => String(e.evaluateur_id) === evaluatorId)
    return evalStat?.count ?? 0
  }

  const handleModeChange = (newMode: "unassigned" | "all") => {
    setMode(newMode)
    setCounts({})
  }

  const handleEqualSplit = () => {
    if (evaluators.length === 0 || targetIsZero) return
    const base = Math.floor(targetTotal / evaluators.length)
    const remainder = targetTotal % evaluators.length
    const newCounts: Record<string, number> = {}
    evaluators.forEach((ev, i) => {
      newCounts[ev.id] = base + (i < remainder ? 1 : 0)
    })
    setCounts(newCounts)
  }

  const handleSubmit = () => {
    if (!canSubmit) return
    const distribution = evaluators
      .map((ev) => ({
        evaluateur_id: Number(ev.id),
        count: counts[ev.id] || 0
      }))
      .filter((d) => d.count > 0)

    if (distribution.length === 0) return
    onDistribute(distribution, mode)
  }

  const handleCountChange = (evaluatorId: string, value: string) => {
    const num = parseInt(value, 10)
    setCounts((prev) => ({
      ...prev,
      [evaluatorId]: isNaN(num) ? 0 : Math.max(0, num)
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Distribuer les candidatures</DialogTitle>
          <DialogDescription>
            Répartissez les candidatures entre les évaluateurs de la session.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Mode toggle */}
          <div className="flex gap-2">
            <Button
              variant={mode === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => handleModeChange("all")}
            >
              Toutes ({totalCandidatures})
            </Button>
            <Button
              variant={mode === "unassigned" ? "default" : "outline"}
              size="sm"
              onClick={() => handleModeChange("unassigned")}
            >
              Non assignées ({stats?.unassigned ?? 0})
            </Button>
          </div>

          {/* Evaluator rows */}
          <div className="flex flex-col gap-2">
            {evaluators.map((ev, idx) => {
              const colorKey = EVALUATOR_COLORS[idx % EVALUATOR_COLORS.length]
              return (
                <div key={ev.id} className="flex items-center gap-3">
                  <Avatar
                    fallback={ev.initials}
                    size="sm"
                    className={EVALUATOR_COLOR_CLASSES[colorKey]}
                  />
                  <span className="text-sm font-medium flex-1 truncate">{ev.name}</span>
                  <span className="text-muted-foreground text-xs w-12 text-right">
                    ({getEvaluatorCurrentCount(ev.id)})
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={targetTotal}
                    value={counts[ev.id] ?? ""}
                    onChange={(e) => handleCountChange(ev.id, e.target.value)}
                    placeholder="0"
                    disabled={targetIsZero}
                    className={`bg-background w-20 rounded-md border px-2 py-1 text-sm text-right ${
                      (counts[ev.id] || 0) > targetTotal
                        ? "border-destructive focus:ring-destructive"
                        : "border-input"
                    }`}
                  />
                </div>
              )
            })}
          </div>

          {/* Summary */}
          <div className="flex flex-col gap-1 border-t pt-3">
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${sumExceedsTotal ? "text-destructive" : "text-foreground"}`}>
                {currentSum} / {targetTotal} assignées
              </span>
              {currentSum > 0 && currentSum < targetTotal && (
                <span className="text-muted-foreground text-xs">
                  {targetTotal - currentSum} restantes en round-robin
                </span>
              )}
              {currentSum === targetTotal && !targetIsZero && (
                <span className="text-xs text-emerald-600">Distribution complète</span>
              )}
            </div>
            {validationMessage && (
              <p className={`text-xs ${sumExceedsTotal ? "text-destructive" : "text-muted-foreground"}`}>
                {validationMessage}
              </p>
            )}
          </div>

          {/* Equal split button */}
          <Button variant="outline" size="sm" className="w-full" onClick={handleEqualSplit} disabled={targetIsZero}>
            <Users className="mr-2 h-4 w-4" />
            Répartir équitablement
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {isPending ? "Distribution..." : "Distribuer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
