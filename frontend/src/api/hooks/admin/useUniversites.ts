"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { universitesApi } from "../../endpoints/admin/universites"
import { queryKeys } from "../../queryKeys"
import type { UniversiteCreatePayload, UniversiteUpdatePayload, PaginationParams } from "../../types"

export function useUniversites(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.universites.list(params),
    queryFn: () => universitesApi.list(params),
  })
}

export function useUniversite(id: number) {
  return useQuery({
    queryKey: queryKeys.universites.detail(id),
    queryFn: () => universitesApi.get(id),
    enabled: id > 0,
  })
}

export function useUniversiteCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UniversiteCreatePayload) => universitesApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.universites.all })
    },
  })
}

export function useUniversiteUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UniversiteUpdatePayload }) =>
      universitesApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.universites.all })
    },
  })
}

export function useUniversiteDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => universitesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.universites.all })
    },
  })
}
