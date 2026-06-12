"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { bilanRecommandationsApi } from "../../endpoints/admin/bilanRecommandations"
import { queryKeys } from "../../queryKeys"
import type { BilanRecommandationCreatePayload, BilanRecommandationUpdatePayload, PaginationParams } from "../../types"

export function useBilanRecommandations(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.bilanRecommandations.list(params),
    queryFn: () => bilanRecommandationsApi.list(params),
  })
}

export function useBilanRecommandation(id: number) {
  return useQuery({
    queryKey: queryKeys.bilanRecommandations.detail(id),
    queryFn: () => bilanRecommandationsApi.get(id),
    enabled: id > 0,
  })
}

export function useBilanRecommandationCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: BilanRecommandationCreatePayload) => bilanRecommandationsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bilanRecommandations.all })
    },
  })
}

export function useBilanRecommandationUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: BilanRecommandationUpdatePayload }) =>
      bilanRecommandationsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bilanRecommandations.all })
    },
  })
}

export function useBilanRecommandationDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => bilanRecommandationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bilanRecommandations.all })
    },
  })
}
