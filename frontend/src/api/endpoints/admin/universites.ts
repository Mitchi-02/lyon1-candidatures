import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, Universite, UniversiteCreatePayload, UniversiteUpdatePayload } from "../../types"

export const universitesApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<Universite>> => {
    const { data } = await apiClient.get("/admin/universites", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Universite>> => {
    const { data } = await apiClient.get(`/admin/universites/${id}`)
    return data
  },

  create: async (payload: UniversiteCreatePayload): Promise<ApiResponse<Universite>> => {
    const { data } = await apiClient.post("/admin/universites", payload)
    return data
  },

  update: async (id: number, payload: UniversiteUpdatePayload): Promise<ApiResponse<Universite>> => {
    const { data } = await apiClient.put(`/admin/universites/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/universites/${id}`)
  },
}
