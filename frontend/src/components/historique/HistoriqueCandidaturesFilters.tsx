"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import type { SessionWithRelations, Categorie, Evaluation } from "@/api/types"

interface HistoriqueCandidaturesFiltersProps {
  searchValue: string
  onSearchChange: (value: string) => void
  sessionFilter: number | ""
  onSessionFilterChange: (value: number | "") => void
  categorieFilter: number | ""
  onCategorieFilterChange: (value: number | "") => void
  evaluationFilter: number | ""
  onEvaluationFilterChange: (value: number | "") => void
  yearFilter: string
  onYearFilterChange: (value: string) => void
  sessions: SessionWithRelations[]
  categories: Categorie[]
  evaluations: Evaluation[]
}

// Generate years from 2020 to current year
function getYearOptions(): string[] {
  const currentYear = new Date().getFullYear()
  const years: string[] = []
  for (let year = currentYear; year >= 2020; year--) {
    years.push(String(year))
  }
  return years
}

export function HistoriqueCandidaturesFilters({
  searchValue,
  onSearchChange,
  sessionFilter,
  onSessionFilterChange,
  categorieFilter,
  onCategorieFilterChange,
  evaluationFilter,
  onEvaluationFilterChange,
  yearFilter,
  onYearFilterChange,
  sessions,
  categories,
  evaluations
}: HistoriqueCandidaturesFiltersProps) {
  const years = getYearOptions()

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-4">
        {/* Search Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative min-w-[200px] flex-1 lg:max-w-md">
            <Input
              type="text"
              placeholder="Rechercher par nom ou ID..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              icon={<Search className="h-5 w-5" />}
            />
          </div>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            value={sessionFilter}
            onChange={(e) => onSessionFilterChange(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Toutes les sessions</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.nom}
              </option>
            ))}
          </Select>

          <Select
            value={categorieFilter}
            onChange={(e) => onCategorieFilterChange(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Toutes les catégories</option>
            {categories.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.nom}
              </option>
            ))}
          </Select>

          <Select
            value={evaluationFilter}
            onChange={(e) => onEvaluationFilterChange(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Toutes les évaluations</option>
            {evaluations.map((evaluation) => (
              <option key={evaluation.id} value={evaluation.id}>
                {evaluation.nom}
              </option>
            ))}
          </Select>

          <Select value={yearFilter} onChange={(e) => onYearFilterChange(e.target.value)}>
            <option value="">Toutes les années</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Card>
  )
}
