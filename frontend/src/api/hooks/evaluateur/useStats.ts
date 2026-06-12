"use client"

import { useQuery } from "@tanstack/react-query"
import { evaluateurStatsApi } from "../../endpoints/evaluateur/stats"
import type { EvaluateurStatsFilters } from "../../endpoints/evaluateur/stats"
import { queryKeys } from "../../queryKeys"

export function useEvaluateurDashboardStats(params?: EvaluateurStatsFilters) {
  return useQuery({
    queryKey: queryKeys.evaluateurStats.dashboard(params),
    queryFn: () => evaluateurStatsApi.getDashboardStats(params)
  })
}
