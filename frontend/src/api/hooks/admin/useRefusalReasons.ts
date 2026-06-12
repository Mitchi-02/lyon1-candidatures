"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { refusalReasonsApi } from "../../endpoints/admin/refusalReasons"
import { queryKeys } from "../../queryKeys"
import type { RefusalReasonCreatePayload, RefusalReasonUpdatePayload, PaginationParams } from "../../types"

export function useRefusalReasons(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.refusalReasons.list(params),
    queryFn: () => refusalReasonsApi.list(params),
  })
}

export function useRefusalReason(id: number) {
  return useQuery({
    queryKey: queryKeys.refusalReasons.detail(id),
    queryFn: () => refusalReasonsApi.get(id),
    enabled: id > 0,
  })
}

export function useRefusalReasonCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RefusalReasonCreatePayload) => refusalReasonsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.refusalReasons.all })
    },
  })
}

export function useRefusalReasonUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RefusalReasonUpdatePayload }) =>
      refusalReasonsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.refusalReasons.all })
    },
  })
}

export function useRefusalReasonDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => refusalReasonsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.refusalReasons.all })
    },
  })
}
