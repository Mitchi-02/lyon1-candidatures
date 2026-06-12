import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, SessionWithRelations, SessionCreatePayload, SessionUpdatePayload } from "../../types"

export const sessionsApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<SessionWithRelations>> => {
    const { data } = await apiClient.get("/admin/sessions", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.get(`/admin/sessions/${id}`)
    return data
  },

  create: async (payload: SessionCreatePayload): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.post("/admin/sessions", payload)
    return data
  },

  update: async (id: number, payload: SessionUpdatePayload): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.put(`/admin/sessions/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/sessions/${id}`)
  },
}
