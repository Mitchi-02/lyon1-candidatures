import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, BilanRecommandation, BilanRecommandationCreatePayload, BilanRecommandationUpdatePayload } from "../../types"

export const bilanRecommandationsApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<BilanRecommandation>> => {
    const { data } = await apiClient.get("/admin/bilan-recommandations", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<BilanRecommandation>> => {
    const { data } = await apiClient.get(`/admin/bilan-recommandations/${id}`)
    return data
  },

  create: async (payload: BilanRecommandationCreatePayload): Promise<ApiResponse<BilanRecommandation>> => {
    const { data } = await apiClient.post("/admin/bilan-recommandations", payload)
    return data
  },

  update: async (id: number, payload: BilanRecommandationUpdatePayload): Promise<ApiResponse<BilanRecommandation>> => {
    const { data } = await apiClient.put(`/admin/bilan-recommandations/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/bilan-recommandations/${id}`)
  },
}
