"use client"

import { useQuery } from "@tanstack/react-query"
import { evaluateurActivitiesApi } from "../../endpoints/evaluateur/activities"
import type { ActivityFilters } from "../../endpoints/evaluateur/activities"
import { queryKeys } from "../../queryKeys"

export function useEvaluateurActivities(params?: ActivityFilters) {
  return useQuery({
    queryKey: queryKeys.evaluateurActivities.list(params),
    queryFn: () => evaluateurActivitiesApi.getActivities(params),
  })
}
