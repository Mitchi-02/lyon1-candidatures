"use client"

import { useQuery } from "@tanstack/react-query"
import { evaluateurHistoriqueApi } from "../../endpoints/evaluateur/historique"
import { queryKeys } from "../../queryKeys"
import type {
  HistoriqueCandidaturesParams,
  UniversiteStatsParams,
  UniversiteCandidaturesParams
} from "../../types"

export function useHistoriqueCandidatures(params?: HistoriqueCandidaturesParams) {
  return useQuery({
    queryKey: queryKeys.evaluateurHistorique.candidatures(params),
    queryFn: () => evaluateurHistoriqueApi.listCandidatures(params)
  })
}

export function useUniversiteStats(params?: UniversiteStatsParams) {
  return useQuery({
    queryKey: queryKeys.evaluateurHistorique.universites(params),
    queryFn: () => evaluateurHistoriqueApi.listUniversites(params)
  })
}

export function useUniversiteCandidatures(
  universiteId: number,
  params?: UniversiteCandidaturesParams,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.evaluateurHistorique.universiteCandidatures(universiteId, params),
    queryFn: () => evaluateurHistoriqueApi.getUniversiteCandidatures(universiteId, params),
    enabled: enabled && universiteId > 0
  })
}

export function useHistoriqueStats() {
  return useQuery({
    queryKey: queryKeys.evaluateurHistorique.stats(),
    queryFn: () => evaluateurHistoriqueApi.getStats()
  })
}
