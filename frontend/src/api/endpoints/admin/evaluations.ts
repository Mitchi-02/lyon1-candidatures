import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, Evaluation, EvaluationCreatePayload, EvaluationUpdatePayload } from "../../types"

export const evaluationsApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<Evaluation>> => {
    const { data } = await apiClient.get("/admin/evaluations", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Evaluation>> => {
    const { data } = await apiClient.get(`/admin/evaluations/${id}`)
    return data
  },

  create: async (payload: EvaluationCreatePayload): Promise<ApiResponse<Evaluation>> => {
    const { data } = await apiClient.post("/admin/evaluations", payload)
    return data
  },

  update: async (id: number, payload: EvaluationUpdatePayload): Promise<ApiResponse<Evaluation>> => {
    const { data } = await apiClient.put(`/admin/evaluations/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/evaluations/${id}`)
  },
}
