"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { niveauxApi } from "../../endpoints/admin/niveaux"
import { queryKeys } from "../../queryKeys"
import type { NiveauCreatePayload, NiveauUpdatePayload, PaginationParams } from "../../types"

export function useNiveaux(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.niveaux.list(params),
    queryFn: () => niveauxApi.list(params),
  })
}

export function useNiveau(id: number) {
  return useQuery({
    queryKey: queryKeys.niveaux.detail(id),
    queryFn: () => niveauxApi.get(id),
    enabled: id > 0,
  })
}

export function useNiveauCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: NiveauCreatePayload) => niveauxApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.niveaux.all })
    },
  })
}

export function useNiveauUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: NiveauUpdatePayload }) =>
      niveauxApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.niveaux.all })
    },
  })
}

export function useNiveauDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => niveauxApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.niveaux.all })
    },
  })
}
