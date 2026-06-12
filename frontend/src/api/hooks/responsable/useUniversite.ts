import { useQuery } from "@tanstack/react-query"
import { responsableCandidaturesApi } from "@/api/endpoints/responsable/candidatures"
import { queryKeys } from "@/api/queryKeys"

export function useResponsableUniversiteStats(candidatureId: number) {
  return useQuery({
    queryKey: queryKeys.responsableCandidatures.universiteStats(candidatureId),
    queryFn: () => responsableCandidaturesApi.getUniversityStats(candidatureId),
    enabled: candidatureId > 0
  })
}

export function useResponsableUniversiteHistory(candidatureId: number) {
  return useQuery({
    queryKey: queryKeys.responsableCandidatures.universiteHistory(candidatureId),
    queryFn: () => responsableCandidaturesApi.getUniversityHistory(candidatureId),
    enabled: candidatureId > 0
  })
}
