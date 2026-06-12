import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, RefusalReason, RefusalReasonCreatePayload, RefusalReasonUpdatePayload } from "../../types"

export const refusalReasonsApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<RefusalReason>> => {
    const { data } = await apiClient.get("/admin/refusal-reasons", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<RefusalReason>> => {
    const { data } = await apiClient.get(`/admin/refusal-reasons/${id}`)
    return data
  },

  create: async (payload: RefusalReasonCreatePayload): Promise<ApiResponse<RefusalReason>> => {
    const { data } = await apiClient.post("/admin/refusal-reasons", payload)
    return data
  },

  update: async (id: number, payload: RefusalReasonUpdatePayload): Promise<ApiResponse<RefusalReason>> => {
    const { data } = await apiClient.put(`/admin/refusal-reasons/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/refusal-reasons/${id}`)
  },
}
