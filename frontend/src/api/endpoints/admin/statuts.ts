import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, Statut, StatutCreatePayload, StatutUpdatePayload } from "../../types"

export const statutsApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<Statut>> => {
    const { data } = await apiClient.get("/admin/statuts", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Statut>> => {
    const { data } = await apiClient.get(`/admin/statuts/${id}`)
    return data
  },

  create: async (payload: StatutCreatePayload): Promise<ApiResponse<Statut>> => {
    const { data } = await apiClient.post("/admin/statuts", payload)
    return data
  },

  update: async (id: number, payload: StatutUpdatePayload): Promise<ApiResponse<Statut>> => {
    const { data } = await apiClient.put(`/admin/statuts/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/statuts/${id}`)
  },
}
