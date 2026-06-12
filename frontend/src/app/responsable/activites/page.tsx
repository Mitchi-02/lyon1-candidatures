"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import {
  Search,
  Upload,
  CheckCircle,
  FileText,
  Clock,
  Filter,
  Calendar,
  ChevronDown,
  X
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Pagination } from "@/components/ui/pagination"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { ITEMS_PER_PAGE } from "@/lib/constants"
import { useActivities } from "@/api/hooks/responsable/useActivities"
import type { ActivityFilters } from "@/api/endpoints/responsable/activities"

type ActivityType = "import" | "evaluation" | "decision"
type DateFilter = "all" | "today" | "yesterday" | "week" | "month"

interface DisplayActivity {
  id: number
  type: ActivityType
  user: {
    name: string
    initials: string
  } | null
  action: string
  target?: string
  timestamp: string
  dateLabel: string
}

const activityTypeConfig: Record<
  ActivityType,
  {
    label: string
    icon: typeof Upload
    color: string
    bgColor: string
  }
> = {
  import: {
    label: "Import",
    icon: Upload,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-900/30"
  },
  evaluation: {
    label: "Évaluation",
    icon: CheckCircle,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30"
  },
  decision: {
    label: "Décision",
    icon: FileText,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30"
  }
}

const dateFilterConfig: Record<DateFilter, string> = {
  all: "Toutes les dates",
  today: "Aujourd'hui",
  yesterday: "Hier",
  week: "7 derniers jours",
  month: "30 derniers jours"
}

const colorClasses = [
  "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300",
  "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300",
  "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300",
  "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300",
  "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300"
]

function getUserColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colorClasses[Math.abs(hash) % colorClasses.length]
}

function formatDateLabel(isoDate: string): string {
  const date = new Date(isoDate)
  const now = new Date()
  const diffTime = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Aujourd'hui"
  if (diffDays === 1) return "Hier"

  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
}

// Multi-select dropdown component
function MultiSelectDropdown({
  label,
  icon: Icon,
  options,
  selectedValues,
  onChange,
  renderOption
}: {
  label: string
  icon: typeof Filter
  options: { id: string; label: string }[]
  selectedValues: Set<string>
  onChange: (values: Set<string>) => void
  renderOption?: (option: { id: string; label: string }) => React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const toggleOption = (id: string) => {
    const newValues = new Set(selectedValues)
    if (newValues.has(id)) {
      newValues.delete(id)
    } else {
      newValues.add(id)
    }
    onChange(newValues)
  }

  const selectAll = () => {
    onChange(new Set(options.map((o) => o.id)))
  }

  const clearAll = () => {
    onChange(new Set())
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "bg-secondary flex h-11 w-full items-center justify-between rounded-lg border px-4 text-sm transition-colors",
          isOpen ? "border-primary ring-primary/20 ring-2" : "border-input",
          selectedValues.size > 0 ? "text-foreground" : "text-muted-foreground"
        )}
      >
        <div className="flex items-center gap-2">
          <Icon className="text-muted-foreground h-4 w-4" />
          <span>
            {selectedValues.size === 0
              ? label
              : selectedValues.size === options.length
                ? "Tous sélectionnés"
                : `${selectedValues.size} sélectionné${selectedValues.size > 1 ? "s" : ""}`}
          </span>
        </div>
        <ChevronDown className={cn("text-muted-foreground h-4 w-4 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="border-border bg-card absolute top-full left-0 z-50 mt-1 w-full min-w-[240px] rounded-lg border shadow-lg">
          {/* Quick actions */}
          <div className="border-border flex items-center justify-between border-b px-3 py-2">
            <button onClick={selectAll} className="text-primary text-xs font-medium hover:underline">
              Tout sélectionner
            </button>
            <button onClick={clearAll} className="text-muted-foreground hover:text-foreground text-xs font-medium">
              Effacer
            </button>
          </div>

          {/* Options */}
          <div className="max-h-[240px] overflow-y-auto p-2">
            {options.map((option) => (
              <label
                key={option.id}
                className="hover:bg-secondary flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 transition-colors"
              >
                <Checkbox checked={selectedValues.has(option.id)} onChange={() => toggleOption(option.id)} />
                {renderOption ? renderOption(option) : <span className="text-foreground text-sm">{option.label}</span>}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ActivitesPage() {
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue)
      setCurrentPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchValue])

  // Build API params — only send one type if exactly one is selected
  const apiParams: ActivityFilters = {
    page: currentPage,
    page_size: ITEMS_PER_PAGE.DEFAULT,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(dateFilter !== "all" && { date_filter: dateFilter }),
    ...(selectedTypes.size === 1 && { type: Array.from(selectedTypes)[0] as ActivityFilters["type"] }),
  }

  const { data: response, isLoading } = useActivities(apiParams)

  const activities: DisplayActivity[] = useMemo(() => {
    if (!response?.data) return []

    let items = response.data.map((a) => ({
      id: a.id,
      type: a.type as ActivityType,
      user: a.user,
      action: a.action,
      target: a.target,
      timestamp: a.timestamp,
      dateLabel: a.date ? formatDateLabel(a.date) : "",
    }))

    // Client-side type filtering when multiple types selected (API only supports single type)
    if (selectedTypes.size > 1) {
      items = items.filter((a) => selectedTypes.has(a.type))
    }

    return items
  }, [response, selectedTypes])

  const total = response?.meta?.total ?? 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE.DEFAULT)

  // Group activities by date label
  const groupedActivities = useMemo(() => {
    const groups: Record<string, DisplayActivity[]> = {}
    activities.forEach((activity) => {
      const key = activity.dateLabel || "Autre"
      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(activity)
    })
    return groups
  }, [activities])

  const typeOptions = Object.entries(activityTypeConfig).map(([id, config]) => ({
    id,
    label: config.label
  }))

  const handleFilterChange = () => {
    setCurrentPage(1)
  }

  const activeFiltersCount =
    (dateFilter !== "all" ? 1 : 0) + (selectedTypes.size > 0 ? 1 : 0) + (debouncedSearch ? 1 : 0)

  const clearAllFilters = () => {
    setSearchValue("")
    setDebouncedSearch("")
    setDateFilter("all")
    setSelectedTypes(new Set())
    setCurrentPage(1)
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Accueil", href: "/responsable" }, { label: "Journal d'activité" }]}
        title="Journal d'activité"
        description="Historique complet des actions effectuées sur la plateforme."
        actions={
          <Badge variant="outline" className="px-3 py-1 text-sm font-medium">
            <Clock className="mr-1 h-3 w-3" />
            {total} activités
          </Badge>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        {/* Filters */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Filter className="text-muted-foreground h-5 w-5" />
                Filtres
                {activeFiltersCount > 0 && (
                  <Badge variant="info" className="ml-2">
                    {activeFiltersCount} actif{activeFiltersCount > 1 ? "s" : ""}
                  </Badge>
                )}
              </CardTitle>
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="mr-1 h-4 w-4" />
                  Effacer tout
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Search */}
              <div>
                <Input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value)
                  }}
                  icon={<Search className="h-5 w-5" />}
                />
              </div>

              {/* Date filter */}
              <Select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value as DateFilter)
                  handleFilterChange()
                }}
                icon={<Calendar className="h-5 w-5" />}
              >
                {Object.entries(dateFilterConfig).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>

              {/* Type filter - Multi-select */}
              <MultiSelectDropdown
                label="Types d'activité"
                icon={Filter}
                options={typeOptions}
                selectedValues={selectedTypes}
                onChange={(values) => {
                  setSelectedTypes(values)
                  handleFilterChange()
                }}
                renderOption={(option) => {
                  const config = activityTypeConfig[option.id as ActivityType]
                  const Icon = config.icon
                  return (
                    <div className="flex items-center gap-2">
                      <div className={cn("flex h-6 w-6 items-center justify-center rounded", config.bgColor)}>
                        <Icon className={cn("h-3 w-3", config.color)} />
                      </div>
                      <span className="text-foreground text-sm">{option.label}</span>
                    </div>
                  )
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Active Filter Tags */}
        {selectedTypes.size > 0 && (
          <div className="flex flex-wrap gap-2">
            {Array.from(selectedTypes).map((typeId) => {
              const config = activityTypeConfig[typeId as ActivityType]
              const Icon = config.icon
              return (
                <button
                  key={typeId}
                  onClick={() => {
                    const newValues = new Set(selectedTypes)
                    newValues.delete(typeId)
                    setSelectedTypes(newValues)
                    handleFilterChange()
                  }}
                  className={cn(
                    "border-primary bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {config.label}
                  <X className="ml-1 h-3 w-3" />
                </button>
              )
            })}
          </div>
        )}

        {/* Activities List */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-4 p-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="bg-secondary mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                  <Clock className="text-muted-foreground h-8 w-8" />
                </div>
                <h3 className="text-foreground mb-1 text-lg font-bold">Aucune activité trouvée</h3>
                <p className="text-muted-foreground mb-4 max-w-sm text-center text-sm">
                  Modifiez vos filtres pour voir plus d'activités.
                </p>
                {activeFiltersCount > 0 && (
                  <Button variant="outline" onClick={clearAllFilters}>
                    Effacer les filtres
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-border divide-y">
                {Object.entries(groupedActivities).map(([date, dateActivities]) => (
                  <div key={date}>
                    {/* Date Header */}
                    <div className="border-border bg-secondary sticky top-0 z-10 border-b px-6 py-2">
                      <span className="text-muted-foreground text-xs font-semibold uppercase">{date}</span>
                    </div>

                    {/* Activities for this date */}
                    <div className="divide-border divide-y">
                      {dateActivities.map((activity) => {
                        const typeConfig = activityTypeConfig[activity.type]
                        const Icon = typeConfig.icon
                        return (
                          <div
                            key={activity.id}
                            className="hover:bg-secondary/50 flex gap-4 px-6 py-4 transition-colors"
                          >
                            {/* Avatar or Icon */}
                            <div className="relative mt-0.5 shrink-0">
                              {activity.user ? (
                                <div
                                  className={cn(
                                    "border-card flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm",
                                    getUserColor(activity.user.name)
                                  )}
                                >
                                  {activity.user.initials}
                                </div>
                              ) : (
                                <div
                                  className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-full",
                                    typeConfig.bgColor
                                  )}
                                >
                                  <Icon className={cn("h-5 w-5", typeConfig.color)} />
                                </div>
                              )}
                            </div>

                            {/* Content */}
                            <div className="flex flex-1 flex-col gap-1">
                              <p className="text-foreground text-sm leading-snug">
                                {activity.user && <span className="font-bold">{activity.user.name} </span>}
                                {activity.action}
                                {activity.target && (
                                  <span className="text-primary font-medium"> {activity.target}</span>
                                )}
                              </p>
                            </div>

                            {/* Timestamp & Type Badge */}
                            <div className="flex shrink-0 flex-col items-end gap-2">
                              <span className="text-muted-foreground text-xs">{activity.timestamp}</span>
                              <Badge variant="outline" className={cn("text-xs", typeConfig.color)}>
                                <Icon className="mr-1 h-3 w-3" />
                                {typeConfig.label}
                              </Badge>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={total}
                itemsPerPage={ITEMS_PER_PAGE.DEFAULT}
                onPageChange={setCurrentPage}
                itemLabel="activités"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
