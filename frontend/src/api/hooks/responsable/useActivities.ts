"use client"

import { useQuery } from "@tanstack/react-query"
import { responsableActivitiesApi } from "../../endpoints/responsable/activities"
import type { ActivityFilters } from "../../endpoints/responsable/activities"
import { queryKeys } from "../../queryKeys"

export function useActivities(params?: ActivityFilters) {
  return useQuery({
    queryKey: queryKeys.responsableActivities.list(params),
    queryFn: () => responsableActivitiesApi.getActivities(params),
  })
}
