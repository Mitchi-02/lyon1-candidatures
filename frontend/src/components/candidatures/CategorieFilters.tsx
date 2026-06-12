"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import type { Evaluator } from "./types"
import type { Categorie, Evaluation } from "@/api/types"

type DecisionFilterValue = number | "all" | "pending"

interface CategorieFiltersProps {
  searchValue: string
  onSearchChange: (value: string) => void
  categorieFilter: number | "all"
  onCategorieFilterChange: (value: number | "all") => void
  decisionFilter: DecisionFilterValue
  onDecisionFilterChange: (value: DecisionFilterValue) => void
  evaluatorFilter?: string
  onEvaluatorFilterChange?: (value: string) => void
  evaluators?: Evaluator[]
  categories?: Categorie[]
  evaluations?: Evaluation[]
}

export function CategorieFilters({
  searchValue,
  onSearchChange,
  categorieFilter,
  onCategorieFilterChange,
  decisionFilter,
  onDecisionFilterChange,
  evaluatorFilter,
  onEvaluatorFilterChange,
  evaluators = [],
  categories = [],
  evaluations = []
}: CategorieFiltersProps) {
  // Build decision options from evaluations data
  const decisionOptions: Array<{ value: DecisionFilterValue; label: string }> = [
    { value: "all", label: "Toutes les decisions" },
    { value: "pending", label: "En attente de decision" },
    ...evaluations.map((ev) => ({
      value: ev.id,
      label: ev.nom
    }))
  ]

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row lg:max-w-2xl">
          <div className="relative min-w-50 flex-1">
            <Input
              type="text"
              placeholder="Rechercher par nom ou ID..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              icon={<Search className="h-5 w-5" />}
            />
          </div>
          {evaluators.length > 0 && onEvaluatorFilterChange && (
            <div className="min-w-45">
              <Select value={evaluatorFilter} onChange={(e) => onEvaluatorFilterChange(e.target.value)}>
                <option value="">Tous les evaluateurs</option>
                {evaluators.map((evaluator) => (
                  <option key={evaluator.id} value={evaluator.id}>
                    {evaluator.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className="min-w-50">
            <Select
              value={String(categorieFilter)}
              onChange={(e) => {
                const val = e.target.value
                if (val === "all") {
                  onCategorieFilterChange("all")
                } else {
                  onCategorieFilterChange(Number(val))
                }
              }}
            >
              <option value="all">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </Select>
          </div>
          <div className="min-w-50">
            <Select
              value={String(decisionFilter)}
              onChange={(e) => {
                const val = e.target.value
                if (val === "all" || val === "pending") {
                  onDecisionFilterChange(val)
                } else {
                  onDecisionFilterChange(Number(val))
                }
              }}
            >
              {decisionOptions.map((option) => (
                <option key={String(option.value)} value={String(option.value)}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>
    </Card>
  )
}
