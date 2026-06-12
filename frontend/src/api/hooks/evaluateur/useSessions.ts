"use client"

import { useQuery } from "@tanstack/react-query"
import { evaluateurSessionsApi } from "../../endpoints/evaluateur/sessions"
import { queryKeys } from "../../queryKeys"
import type { SessionsPaginationParams } from "../../types"

export function useEvaluateurSessions(params?: SessionsPaginationParams) {
  return useQuery({
    queryKey: queryKeys.evaluateurSessions.list(params),
    queryFn: () => evaluateurSessionsApi.list(params)
  })
}

export function useEvaluateurSession(id: number) {
  return useQuery({
    queryKey: queryKeys.evaluateurSessions.detail(id),
    queryFn: () => evaluateurSessionsApi.get(id),
    enabled: id > 0
  })
}
