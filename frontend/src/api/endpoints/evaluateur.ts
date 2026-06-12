import apiClient from "@/lib/apiClient"
import type {
  ApiResponse,
  Evaluateur,
  EvaluateurCreatePayload,
  EvaluateurUpdatePayload,
} from "../types"

export const evaluateurApi = {
  list: async (search?: string): Promise<ApiResponse<Evaluateur[]>> => {
    const { data } = await apiClient.get("/responsable/evaluateurs", {
      params: search ? { search } : undefined,
    })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Evaluateur>> => {
    const { data } = await apiClient.get(`/responsable/evaluateurs/${id}`)
    return data
  },

  create: async (payload: EvaluateurCreatePayload): Promise<ApiResponse<Evaluateur>> => {
    const { data } = await apiClient.post("/responsable/evaluateurs", payload)
    return data
  },

  update: async (
    id: number,
    payload: EvaluateurUpdatePayload
  ): Promise<ApiResponse<Evaluateur>> => {
    const { data } = await apiClient.put(`/responsable/evaluateurs/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/responsable/evaluateurs/${id}`)
  },
}
