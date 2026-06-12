import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, Niveau, NiveauCreatePayload, NiveauUpdatePayload } from "../../types"

export const niveauxApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<Niveau>> => {
    const { data } = await apiClient.get("/admin/niveaux", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Niveau>> => {
    const { data } = await apiClient.get(`/admin/niveaux/${id}`)
    return data
  },

  create: async (payload: NiveauCreatePayload): Promise<ApiResponse<Niveau>> => {
    const { data } = await apiClient.post("/admin/niveaux", payload)
    return data
  },

  update: async (id: number, payload: NiveauUpdatePayload): Promise<ApiResponse<Niveau>> => {
    const { data } = await apiClient.put(`/admin/niveaux/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/niveaux/${id}`)
  },
}
