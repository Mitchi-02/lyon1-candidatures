"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import type { Evaluator } from "./types"
import { Categorie, Evaluation, Statut } from "@/api"

interface CandidaturesFiltersProps {
  searchValue: string
  onSearchChange: (value: string) => void
  statusFilter: number | "all"
  onStatusFilterChange: (value: number | "all") => void
  categoryFilter?: number | ""
  onCategoryFilterChange?: (value: number | "") => void
  categories?: Categorie[]
  statuses?: Statut[]
  evaluationFilter?: number | ""
  onEvaluationFilterChange?: (value: number | "") => void
  evaluations?: Evaluation[]
  evaluatorFilter?: string
  onEvaluatorFilterChange?: (value: string) => void
  evaluators?: Evaluator[]
  showStatusButtons?: boolean
}

export function CandidaturesFilters({
  searchValue,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories = [],
  statuses = [],
  evaluationFilter,
  onEvaluationFilterChange,
  evaluations = [],
  evaluatorFilter,
  onEvaluatorFilterChange,
  evaluators = []
}: CandidaturesFiltersProps) {
  return (
    <Card className="p-4">
      <div className="flex flex-col gap-4">
        {/* Search and Filter Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative min-w-50 flex-1">
            <Input
              type="text"
              placeholder="Rechercher par nom ou ID..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              icon={<Search className="h-5 w-5" />}
            />
          </div>

          {/* Status Filter Select */}
          <div className="min-w-45">
            <Select
              value={statusFilter === "all" ? "all" : String(statusFilter)}
              onChange={(e) => {
                const v = e.target.value
                onStatusFilterChange(v === "all" ? "all" : Number(v))
              }}
            >
              <option value="all">Tous les statuts</option>
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom}
                </option>
              ))}
            </Select>
          </div>

          {/* Category Filter Select */}
          {onCategoryFilterChange && (
            <div className="min-w-45">
              <Select
                value={categoryFilter?.toString() || ""}
                onChange={(e) => onCategoryFilterChange(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">Toutes les catégories</option>
                <option value="0">Non catégorisée</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nom}
                  </option>
                ))}
              </Select>
            </div>
          )}

          {/* Evaluation Filter Select */}
          {onEvaluationFilterChange && (
            <div className="min-w-45">
              <Select
                value={evaluationFilter?.toString() || ""}
                onChange={(e) => onEvaluationFilterChange(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">Toutes les décisions</option>
                {evaluations.map((evaluation) => (
                  <option key={evaluation.id} value={evaluation.id}>
                    {evaluation.nom}
                  </option>
                ))}
              </Select>
            </div>
          )}

          {/* Evaluator Filter Select */}
          {evaluators.length > 0 && onEvaluatorFilterChange && (
            <div className="min-w-45">
              <Select value={evaluatorFilter} onChange={(e) => onEvaluatorFilterChange(e.target.value)}>
                <option value="">Tous les évaluateurs</option>
                {evaluators.map((evaluator) => (
                  <option key={evaluator.id} value={evaluator.id}>
                    {evaluator.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
