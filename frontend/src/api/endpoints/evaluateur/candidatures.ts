import apiClient from "@/lib/apiClient"
import type {
  ApiResponse,
  CandidatureWithRelations,
  CandidatureUpdateData,
  CandidatureFiltersParams,
  PaginatedResponse,
  AnnotationUpdatePayload,
  CandidatDetail
} from "../../types"

export const evaluateurCandidaturesApi = {
  list: async (params?: CandidatureFiltersParams): Promise<PaginatedResponse<CandidatureWithRelations>> => {
    const { data } = await apiClient.get("/evaluateur/candidatures", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<CandidatureWithRelations>> => {
    const { data } = await apiClient.get(`/evaluateur/candidatures/${id}`)
    return data
  },

  update: async (id: number, payload: CandidatureUpdateData): Promise<ApiResponse<CandidatureWithRelations>> => {
    const { data } = await apiClient.patch(`/evaluateur/candidatures/${id}`, payload)
    return data
  },

  stats: async (sessionId: number): Promise<ApiResponse<Record<string, unknown>>> => {
    const { data } = await apiClient.get("/evaluateur/candidatures/stats", {
      params: { session_id: sessionId }
    })
    return data
  },

  updateAnnotation: async (id: number, payload: AnnotationUpdatePayload): Promise<ApiResponse<CandidatDetail>> => {
    const { data } = await apiClient.patch(`/evaluateur/candidatures/${id}/annotation`, payload)
    return data
  }
}
