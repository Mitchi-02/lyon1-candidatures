"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { typesCandidaturesApi } from "../../endpoints/admin/typesCandidatures"
import { queryKeys } from "../../queryKeys"
import type { TypeCandidatureCreatePayload, TypeCandidatureUpdatePayload, PaginationParams } from "../../types"

export function useTypesCandidatures(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.typesCandidatures.list(params),
    queryFn: () => typesCandidaturesApi.list(params),
  })
}

export function useTypeCandidature(id: number) {
  return useQuery({
    queryKey: queryKeys.typesCandidatures.detail(id),
    queryFn: () => typesCandidaturesApi.get(id),
    enabled: id > 0,
  })
}

export function useTypeCandidatureCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TypeCandidatureCreatePayload) => typesCandidaturesApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.typesCandidatures.all })
    },
  })
}

export function useTypeCandidatureUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TypeCandidatureUpdatePayload }) =>
      typesCandidaturesApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.typesCandidatures.all })
    },
  })
}

export function useTypeCandidatureDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => typesCandidaturesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.typesCandidatures.all })
    },
  })
}
