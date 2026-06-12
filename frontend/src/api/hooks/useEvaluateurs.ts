"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { evaluateurApi } from "../endpoints/evaluateur"
import { queryKeys } from "../queryKeys"
import type { EvaluateurCreatePayload, EvaluateurUpdatePayload } from "../types"

export function useEvaluateurs(search?: string) {
  return useQuery({
    queryKey: queryKeys.evaluateurs.list(search),
    queryFn: () => evaluateurApi.list(search),
  })
}

export function useEvaluateur(id: number) {
  return useQuery({
    queryKey: queryKeys.evaluateurs.detail(id),
    queryFn: () => evaluateurApi.get(id),
    enabled: id > 0,
  })
}

export function useEvaluateurCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: EvaluateurCreatePayload) => evaluateurApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluateurs.all })
    },
  })
}

export function useEvaluateurUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EvaluateurUpdatePayload }) =>
      evaluateurApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluateurs.all })
    },
  })
}

export function useEvaluateurDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => evaluateurApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluateurs.all })
    },
  })
}
