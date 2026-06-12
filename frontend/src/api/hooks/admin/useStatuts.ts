"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { statutsApi } from "../../endpoints/admin/statuts"
import { queryKeys } from "../../queryKeys"
import type { StatutCreatePayload, StatutUpdatePayload, PaginationParams } from "../../types"

export function useStatut(id: number) {
  return useQuery({
    queryKey: queryKeys.statuts.detail(id),
    queryFn: () => statutsApi.get(id),
    enabled: id > 0
  })
}

export function useStatuts(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.statuts.list(params),
    queryFn: () => statutsApi.list(params)
  })
}

export function useStatutCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: StatutCreatePayload) => statutsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.statuts.all })
    }
  })
}

export function useStatutUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: StatutUpdatePayload }) => statutsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.statuts.all })
    }
  })
}

export function useStatutDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => statutsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.statuts.all })
    }
  })
}
