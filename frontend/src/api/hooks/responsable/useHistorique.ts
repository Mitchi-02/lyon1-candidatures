"use client"

import { useQuery } from "@tanstack/react-query"
import { responsableHistoriqueApi } from "../../endpoints/responsable/historique"
import { queryKeys } from "../../queryKeys"
import type {
  HistoriqueCandidaturesParams,
  UniversiteStatsParams,
  UniversiteCandidaturesParams
} from "../../types"

export function useResponsableHistoriqueCandidatures(params?: HistoriqueCandidaturesParams & { evaluateur_id?: number }) {
  return useQuery({
    queryKey: queryKeys.responsableHistorique.candidatures(params),
    queryFn: () => responsableHistoriqueApi.listCandidatures(params)
  })
}

export function useResponsableUniversiteHistoriqueStats(params?: Omit<UniversiteStatsParams, "scope">) {
  return useQuery({
    queryKey: queryKeys.responsableHistorique.universites(params),
    queryFn: () => responsableHistoriqueApi.listUniversites(params)
  })
}

export function useResponsableUniversiteHistoriqueCandidatures(
  universiteId: number,
  params?: UniversiteCandidaturesParams,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.responsableHistorique.universiteCandidatures(universiteId, params),
    queryFn: () => responsableHistoriqueApi.getUniversiteCandidatures(universiteId, params),
    enabled: enabled && universiteId > 0
  })
}

export function useResponsableHistoriqueStats() {
  return useQuery({
    queryKey: queryKeys.responsableHistorique.stats(),
    queryFn: () => responsableHistoriqueApi.getStats()
  })
}
