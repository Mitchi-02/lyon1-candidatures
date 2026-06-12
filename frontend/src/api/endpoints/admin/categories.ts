import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, Categorie, CategorieCreatePayload, CategorieUpdatePayload } from "../../types"

export const categoriesApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<Categorie>> => {
    const { data } = await apiClient.get("/admin/categories", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Categorie>> => {
    const { data } = await apiClient.get(`/admin/categories/${id}`)
    return data
  },

  create: async (payload: CategorieCreatePayload): Promise<ApiResponse<Categorie>> => {
    const { data } = await apiClient.post("/admin/categories", payload)
    return data
  },

  update: async (id: number, payload: CategorieUpdatePayload): Promise<ApiResponse<Categorie>> => {
    const { data } = await apiClient.put(`/admin/categories/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/categories/${id}`)
  },
}
