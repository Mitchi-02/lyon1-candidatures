"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { evaluateurCandidaturesApi } from "../../endpoints/evaluateur/candidatures"
import { queryKeys } from "../../queryKeys"
import type { CandidatureFiltersParams, CandidatureUpdateData, AnnotationUpdatePayload } from "../../types"

export function useEvaluateurCandidatures(params?: CandidatureFiltersParams) {
  return useQuery({
    queryKey: queryKeys.evaluateurCandidatures.list(params),
    queryFn: () => evaluateurCandidaturesApi.list(params)
  })
}

export function useEvaluateurCandidature(id: number) {
  return useQuery({
    queryKey: queryKeys.evaluateurCandidatures.detail(id),
    queryFn: () => evaluateurCandidaturesApi.get(id),
    enabled: id > 0
  })
}

export function useEvaluateurCandidatureUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CandidatureUpdateData }) =>
      evaluateurCandidaturesApi.update(id, payload),
    onSuccess: (data, variables) => {
      // Invalidate list queries
      queryClient.invalidateQueries({
        queryKey: queryKeys.evaluateurCandidatures.lists()
      })
      // Update detail query
      queryClient.setQueryData(
        queryKeys.evaluateurCandidatures.detail(variables.id),
        data
      )
    }
  })
}

export function useAnnotationUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AnnotationUpdatePayload }) =>
      evaluateurCandidaturesApi.updateAnnotation(id, payload),
    onSuccess: (_data, variables) => {
      // Invalidate detail query to refresh candidat data
      queryClient.invalidateQueries({
        queryKey: queryKeys.evaluateurCandidatures.detail(variables.id)
      })
    }
  })
}

export function useEvaluateurCandidaturesStats(sessionId: number) {
  return useQuery({
    queryKey: queryKeys.evaluateurCandidatures.stats(sessionId),
    queryFn: () => evaluateurCandidaturesApi.stats(sessionId),
    enabled: sessionId > 0
  })
}
