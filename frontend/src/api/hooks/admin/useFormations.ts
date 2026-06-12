"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { formationsApi } from "../../endpoints/admin/formations"
import { queryKeys } from "../../queryKeys"
import type { FormationCreatePayload, FormationUpdatePayload, PaginationParams } from "../../types"

export function useFormations(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.formations.list(params),
    queryFn: () => formationsApi.list(params),
  })
}

export function useFormation(id: number) {
  return useQuery({
    queryKey: queryKeys.formations.detail(id),
    queryFn: () => formationsApi.get(id),
    enabled: id > 0,
  })
}

export function useFormationCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: FormationCreatePayload) => formationsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.formations.all })
    },
  })
}

export function useFormationUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: FormationUpdatePayload }) =>
      formationsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.formations.all })
    },
  })
}

export function useFormationDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => formationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.formations.all })
    },
  })
}
