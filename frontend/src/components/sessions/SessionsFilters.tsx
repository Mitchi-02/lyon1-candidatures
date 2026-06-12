"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { useSessionTypes } from "@/api/hooks/usePublic"

interface SessionsFiltersProps {
  searchValue: string
  onSearchChange: (value: string) => void
  typeFilter: number | ""
  onTypeFilterChange: (value: number | "") => void
}

export function SessionsFilters({ searchValue, onSearchChange, typeFilter, onTypeFilterChange }: SessionsFiltersProps) {
  const { data: sessionTypes, isLoading } = useSessionTypes()

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Search Bar */}
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Rechercher par nom de session..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            icon={<Search className="h-5 w-5" />}
          />
        </div>

        <div className="bg-border hidden h-8 w-px lg:block" />

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap md:flex-nowrap lg:w-auto">
          <div className="w-full sm:w-48">
            <Select
              value={typeFilter}
              onChange={(e) => onTypeFilterChange(e.target.value === "" ? "" : Number(e.target.value))}
              disabled={isLoading}
            >
              <option value="">Tous les types</option>
              {sessionTypes?.map((type: { id: number; nom: string }) => (
                <option key={type.id} value={type.id}>
                  {type.nom}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>
    </Card>
  )
}
