"use client"

import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { SessionWithRelations } from "@/api/types"

export type ScopeFilter = "self" | "all"

interface UniversiteStatsFiltersProps {
  searchValue: string
  onSearchChange: (value: string) => void
  scopeFilter: ScopeFilter
  onScopeFilterChange: (value: ScopeFilter) => void
  sessionFilter: number | ""
  onSessionFilterChange: (value: number | "") => void
  yearFilter: string
  onYearFilterChange: (value: string) => void
  sessions: SessionWithRelations[]
  showScope?: boolean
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

export function UniversiteStatsFilters({
  searchValue,
  onSearchChange,
  scopeFilter,
  onScopeFilterChange,
  sessionFilter,
  onSessionFilterChange,
  yearFilter,
  onYearFilterChange,
  sessions,
  showScope = true
}: UniversiteStatsFiltersProps) {
  const years = getYearOptions()

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-4">
        {/* Scope Toggle */}
        {showScope && <div className="flex flex-col gap-2">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Périmètre des données
          </span>
          <div className="flex gap-2">
            <Button
              variant={scopeFilter === "self" ? "default" : "secondary"}
              size="sm"
              className={cn(
                "h-9 gap-2 transition-colors",
                scopeFilter === "self" ? "shadow-sm" : "text-foreground hover:bg-secondary/80"
              )}
              onClick={() => onScopeFilterChange("self")}
            >
              <span
                className={cn("h-2 w-2 rounded-full", scopeFilter === "self" ? "bg-white" : "bg-primary")}
              />
              Mes évaluations
            </Button>
            <Button
              variant={scopeFilter === "all" ? "default" : "secondary"}
              size="sm"
              className={cn(
                "h-9 gap-2 transition-colors",
                scopeFilter === "all" ? "shadow-sm" : "text-foreground hover:bg-secondary/80"
              )}
              onClick={() => onScopeFilterChange("all")}
            >
              <span
                className={cn("h-2 w-2 rounded-full", scopeFilter === "all" ? "bg-white" : "bg-purple-500")}
              />
              Tous les évaluateurs
            </Button>
          </div>
        </div>}

        {/* Search and Filters Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative min-w-[200px] flex-1 lg:max-w-md">
            <Input
              type="text"
              placeholder="Rechercher une université..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              icon={<Search className="h-5 w-5" />}
            />
          </div>

          <div className="flex flex-1 gap-3">
            <Select
              value={sessionFilter}
              onChange={(e) => onSessionFilterChange(e.target.value ? Number(e.target.value) : "")}
              className="min-w-[180px]"
            >
              <option value="">Toutes les sessions</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.nom}
                </option>
              ))}
            </Select>

            <Select
              value={yearFilter}
              onChange={(e) => onYearFilterChange(e.target.value)}
              className="min-w-[140px]"
            >
              <option value="">Toutes les années</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>
    </Card>
  )
}
