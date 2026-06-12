import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, TypeCandidature, TypeCandidatureCreatePayload, TypeCandidatureUpdatePayload } from "../../types"

export const typesCandidaturesApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<TypeCandidature>> => {
    const { data } = await apiClient.get("/admin/types-candidatures", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<TypeCandidature>> => {
    const { data } = await apiClient.get(`/admin/types-candidatures/${id}`)
    return data
  },

  create: async (payload: TypeCandidatureCreatePayload): Promise<ApiResponse<TypeCandidature>> => {
    const { data } = await apiClient.post("/admin/types-candidatures", payload)
    return data
  },

  update: async (id: number, payload: TypeCandidatureUpdatePayload): Promise<ApiResponse<TypeCandidature>> => {
    const { data } = await apiClient.put(`/admin/types-candidatures/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/types-candidatures/${id}`)
  },
}
