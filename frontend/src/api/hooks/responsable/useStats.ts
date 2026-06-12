"use client"

import { useQuery } from "@tanstack/react-query"
import { responsableStatsApi } from "../../endpoints/responsable/stats"
import type { StatsFilters } from "../../endpoints/responsable/stats"
import { queryKeys } from "../../queryKeys"

export function useResponsableDashboardStats(params?: StatsFilters) {
  return useQuery({
    queryKey: queryKeys.responsableStats.dashboard(params),
    queryFn: () => responsableStatsApi.getDashboardStats(params)
  })
}

export function useResponsableDetailedStats(params?: StatsFilters) {
  return useQuery({
    queryKey: queryKeys.responsableStats.detailed(params),
    queryFn: () => responsableStatsApi.getDetailedStats(params)
  })
}
