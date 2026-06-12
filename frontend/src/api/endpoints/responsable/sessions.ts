import apiClient from "@/lib/apiClient"
import type {
  ApiResponse,
  PaginatedResponse,
  SessionsPaginationParams,
  SessionWithRelations,
  ResponsableSessionCreatePayload,
  ResponsableSessionUpdatePayload
} from "../../types"

export const responsableSessionsApi = {
  list: async (params?: SessionsPaginationParams): Promise<PaginatedResponse<SessionWithRelations>> => {
    const { data } = await apiClient.get("/responsable/sessions", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.get(`/responsable/sessions/${id}`)
    return data
  },

  create: async (payload: ResponsableSessionCreatePayload): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.post("/responsable/sessions", payload)
    return data
  },

  update: async (id: number, payload: ResponsableSessionUpdatePayload): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.put(`/responsable/sessions/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/responsable/sessions/${id}`)
  },
}
