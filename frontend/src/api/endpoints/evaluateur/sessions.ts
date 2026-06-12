import apiClient from "@/lib/apiClient"
import type {
  ApiResponse,
  PaginatedResponse,
  SessionsPaginationParams,
  SessionWithRelations
} from "../../types"

export const evaluateurSessionsApi = {
  list: async (params?: SessionsPaginationParams): Promise<PaginatedResponse<SessionWithRelations>> => {
    const { data } = await apiClient.get("/evaluateur/sessions", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<SessionWithRelations>> => {
    const { data } = await apiClient.get(`/evaluateur/sessions/${id}`)
    return data
  }
}
