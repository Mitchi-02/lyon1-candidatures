import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, SessionStatus, SessionStatusCreatePayload, SessionStatusUpdatePayload } from "../../types"

export const sessionStatusesApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<SessionStatus>> => {
    const { data } = await apiClient.get("/admin/session-statuses", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<SessionStatus>> => {
    const { data } = await apiClient.get(`/admin/session-statuses/${id}`)
    return data
  },

  create: async (payload: SessionStatusCreatePayload): Promise<ApiResponse<SessionStatus>> => {
    const { data } = await apiClient.post("/admin/session-statuses", payload)
    return data
  },

  update: async (id: number, payload: SessionStatusUpdatePayload): Promise<ApiResponse<SessionStatus>> => {
    const { data } = await apiClient.put(`/admin/session-statuses/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/session-statuses/${id}`)
  },
}
