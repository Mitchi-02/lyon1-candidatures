"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { categoriesApi } from "../../endpoints/admin/categories"
import { queryKeys } from "../../queryKeys"
import type { CategorieCreatePayload, CategorieUpdatePayload, PaginationParams } from "../../types"

export function useCategories(params?: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.categories.list(params),
    queryFn: () => categoriesApi.list(params),
  })
}

export function useCategorie(id: number) {
  return useQuery({
    queryKey: queryKeys.categories.detail(id),
    queryFn: () => categoriesApi.get(id),
    enabled: id > 0,
  })
}

export function useCategorieCreate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CategorieCreatePayload) => categoriesApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
    },
  })
}

export function useCategorieUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CategorieUpdatePayload }) =>
      categoriesApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
    },
  })
}

export function useCategorieDelete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => categoriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
    },
  })
}
