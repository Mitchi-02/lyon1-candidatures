"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { evaluationsApi } from "../../endpoints/admin/evaluations"
import { queryKeys } from "../../queryKeys"
import type { EvaluationCreatePayload, EvaluationUpdatePayload, PaginationParams } from "../../types"

export function useEvaluations(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.evaluations.list(params),
    queryFn: () => evaluationsApi.list(params),
  })
}

export function useEvaluation(id: number) {
  return useQuery({
    queryKey: queryKeys.evaluations.detail(id),
    queryFn: () => evaluationsApi.get(id),
    enabled: id > 0,
  })
}

export function useEvaluationCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: EvaluationCreatePayload) => evaluationsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluations.all })
    },
  })
}

export function useEvaluationUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EvaluationUpdatePayload }) =>
      evaluationsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluations.all })
    },
  })
}

export function useEvaluationDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => evaluationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluations.all })
    },
  })
}
