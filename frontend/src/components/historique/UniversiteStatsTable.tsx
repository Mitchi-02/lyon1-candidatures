"use client"

import { ChevronRight, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import type { UniversiteStatsItem, UniversiteStatsAggregates } from "@/api/types"

interface UniversiteStatsTableProps {
  universites: UniversiteStatsItem[]
  aggregates?: UniversiteStatsAggregates
  onUniversiteClick?: (universite: UniversiteStatsItem) => void
}

function getAcceptanceRateBadge(rate: number) {
  if (rate >= 60) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-600 dark:text-green-400">
        <TrendingUp className="h-4 w-4" />
        {rate.toFixed(1)}%
      </span>
    )
  }
  if (rate >= 30) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
        <Minus className="h-4 w-4" />
        {rate.toFixed(1)}%
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 dark:text-red-400">
      <TrendingDown className="h-4 w-4" />
      {rate.toFixed(1)}%
    </span>
  )
}

export function UniversiteStatsTable({
  universites,
  aggregates,
  onUniversiteClick
}: UniversiteStatsTableProps) {
  return (
    <div className="overflow-x-auto">
      {/* Aggregates Summary */}
      {aggregates && (
        <div className="border-border grid grid-cols-2 gap-4 border-b p-4 sm:grid-cols-4 lg:grid-cols-5">
          <div className="flex flex-col">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Total candidatures
            </span>
            <span className="text-foreground text-2xl font-bold">{aggregates.total_candidatures}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Acceptées
            </span>
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">
              {aggregates.total_accepted}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Refusées
            </span>
            <span className="text-2xl font-bold text-red-600 dark:text-red-400">
              {aggregates.total_refused}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Taux d&apos;acceptation
            </span>
            <span className="text-foreground text-2xl font-bold">
              {aggregates.overall_acceptance_rate.toFixed(1)}%
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Universités
            </span>
            <span className="text-foreground text-2xl font-bold">{aggregates.universities_count}</span>
          </div>
        </div>
      )}

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-border bg-secondary border-b">
            <th className="text-muted-foreground w-[25%] px-6 py-4 text-xs font-bold uppercase tracking-wider">
              Université
            </th>
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">
              Cette année
            </th>
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">
              Années préc.
            </th>
            <th className="text-muted-foreground w-[10%] px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">
              Total
            </th>
            <th className="text-muted-foreground w-[10%] px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">
              Acceptés
            </th>
            <th className="text-muted-foreground w-[12%] px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">
              Taux
            </th>
            <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold uppercase tracking-wider">
              Niveaux
            </th>
            <th className="text-muted-foreground w-[4%] px-6 py-4 text-xs font-bold uppercase tracking-wider"></th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {universites.map((item) => (
            <tr
              key={item.universite.id}
              className={cn(
                "group transition-colors hover:bg-secondary/50",
                onUniversiteClick && "cursor-pointer"
              )}
              onClick={() => onUniversiteClick?.(item)}
            >
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-foreground text-sm font-semibold">{item.universite.nom}</span>
                  {item.universite.pays && (
                    <span className="text-muted-foreground text-xs">{item.universite.pays}</span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <Badge variant="outline" className="font-mono">
                  {item.statistics.candidatures_current_year}
                </Badge>
              </td>
              <td className="text-muted-foreground px-6 py-4 text-center text-sm">
                {item.statistics.candidatures_previous_years}
              </td>
              <td className="px-6 py-4 text-center">
                <span className="text-foreground text-sm font-semibold">
                  {item.statistics.candidatures_total}
                </span>
              </td>
              <td className="px-6 py-4 text-center">
                <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {item.statistics.candidatures_accepted}
                </span>
              </td>
              <td className="px-6 py-4 text-center">
                {getAcceptanceRateBadge(item.statistics.acceptance_rate)}
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-wrap gap-1">
                  {item.levels_breakdown.slice(0, 3).map((level) => (
                    <Badge
                      key={level.niveau.id}
                      variant="outline"
                      className="text-xs"
                      title={`${level.count} candidatures, ${level.accepted} acceptées`}
                    >
                      {level.niveau.nom}: {level.count}
                    </Badge>
                  ))}
                  {item.levels_breakdown.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{item.levels_breakdown.length - 3}
                    </Badge>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <ChevronRight className="text-muted-foreground h-5 w-5 opacity-0 transition-opacity group-hover:opacity-100" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
