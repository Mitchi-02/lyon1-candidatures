"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sessionsApi } from "../../endpoints/admin/sessions"
import { queryKeys } from "../../queryKeys"
import type { SessionCreatePayload, SessionUpdatePayload, PaginationParams } from "../../types"

export function useSessions(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.sessions.list(params),
    queryFn: () => sessionsApi.list(params),
  })
}

export function useSession(id: number) {
  return useQuery({
    queryKey: queryKeys.sessions.detail(id),
    queryFn: () => sessionsApi.get(id),
    enabled: id > 0,
  })
}

export function useSessionCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SessionCreatePayload) => sessionsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all })
    },
  })
}

export function useSessionUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SessionUpdatePayload }) =>
      sessionsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all })
    },
  })
}

export function useSessionDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => sessionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all })
    },
  })
}
