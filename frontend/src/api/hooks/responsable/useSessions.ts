"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { responsableSessionsApi } from "../../endpoints/responsable/sessions"
import { queryKeys } from "../../queryKeys"
import type { ResponsableSessionCreatePayload, ResponsableSessionUpdatePayload, SessionsPaginationParams } from "../../types"

export function useResponsableSessions(params?: SessionsPaginationParams) {
  return useQuery({
    queryKey: queryKeys.responsableSessions.list(params),
    queryFn: () => responsableSessionsApi.list(params),
  })
}

export function useResponsableSession(id: number) {
  return useQuery({
    queryKey: queryKeys.responsableSessions.detail(id),
    queryFn: () => responsableSessionsApi.get(id),
    enabled: id > 0,
  })
}

export function useResponsableSessionCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ResponsableSessionCreatePayload) => responsableSessionsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.responsableSessions.all })
    },
  })
}

export function useResponsableSessionUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ResponsableSessionUpdatePayload }) =>
      responsableSessionsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.responsableSessions.all })
    },
  })
}

export function useResponsableSessionDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => responsableSessionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.responsableSessions.all })
    },
  })
}
