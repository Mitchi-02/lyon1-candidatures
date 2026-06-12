import { useQuery } from "@tanstack/react-query"
import { evaluateurHistoriqueApi } from "@/api/endpoints/evaluateur/historique"
import { queryKeys } from "@/api/queryKeys"

export function useEvaluateurUniversiteStats(candidatureId: number) {
  return useQuery({
    queryKey: queryKeys.evaluateurHistorique.universiteStats(candidatureId),
    queryFn: () => evaluateurHistoriqueApi.getUniversityStats(candidatureId),
    enabled: candidatureId > 0
  })
}

export function useEvaluateurUniversiteHistory(candidatureId: number) {
  return useQuery({
    queryKey: queryKeys.evaluateurHistorique.universiteHistory(candidatureId),
    queryFn: () => evaluateurHistoriqueApi.getUniversityHistory(candidatureId),
    enabled: candidatureId > 0
  })
}
