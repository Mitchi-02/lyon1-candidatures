"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sessionStatusesApi } from "../../endpoints/admin/sessionStatuses"
import { queryKeys } from "../../queryKeys"
import type { SessionStatusCreatePayload, SessionStatusUpdatePayload, PaginationParams } from "../../types"

export function useSessionStatuses(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.sessionStatuses.list(params),
    queryFn: () => sessionStatusesApi.list(params),
  })
}

export function useSessionStatus(id: number) {
  return useQuery({
    queryKey: queryKeys.sessionStatuses.detail(id),
    queryFn: () => sessionStatusesApi.get(id),
    enabled: id > 0,
  })
}

export function useSessionStatusCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SessionStatusCreatePayload) => sessionStatusesApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessionStatuses.all })
    },
  })
}

export function useSessionStatusUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SessionStatusUpdatePayload }) =>
      sessionStatusesApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessionStatuses.all })
    },
  })
}

export function useSessionStatusDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => sessionStatusesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessionStatuses.all })
    },
  })
}
