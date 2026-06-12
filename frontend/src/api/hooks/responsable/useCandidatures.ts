import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "../../queryKeys"
import { responsableCandidaturesApi, type DistributionConfig } from "../../endpoints/responsable/candidatures"
import type { CandidaturesFiltersParams, CandidatureUpdateData, AnnotationUpdatePayload } from "../../types"

export function useResponsableCandidatures(params?: CandidaturesFiltersParams) {
  return useQuery({
    queryKey: queryKeys.responsableCandidatures.list(params),
    queryFn: () => responsableCandidaturesApi.list(params),
    enabled: params?.session_id !== undefined
  })
}

export function useResponsableCandidature(id: number) {
  return useQuery({
    queryKey: queryKeys.responsableCandidatures.detail(id),
    queryFn: () => responsableCandidaturesApi.get(id),
    enabled: id > 0
  })
}

export function useResponsableCandidatureStats(sessionId: number) {
  return useQuery({
    queryKey: queryKeys.responsableCandidatures.stats(sessionId),
    queryFn: () => responsableCandidaturesApi.stats(sessionId),
    enabled: sessionId > 0
  })
}

export function useResponsableCandidatureUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CandidatureUpdateData }) =>
      responsableCandidaturesApi.update(id, payload),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.responsableCandidatures.all
      })
      queryClient.setQueryData(
        queryKeys.responsableCandidatures.detail(variables.id),
        data
      )
    }
  })
}

export function useResponsableCandidatureDistribute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (config: DistributionConfig) =>
      responsableCandidaturesApi.distribute(config),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.responsableCandidatures.all
      })
    }
  })
}

export function useResponsableAnnotationUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AnnotationUpdatePayload }) =>
      responsableCandidaturesApi.updateAnnotation(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.responsableCandidatures.detail(variables.id)
      })
    }
  })
}
