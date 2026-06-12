import apiClient from "@/lib/apiClient"
import type {
  PaginatedResponse,
  ApiResponse,
  HistoriqueCandidaturesParams,
  HistoriqueCandidatureItem,
  UniversiteStatsParams,
  UniversiteStatsResponse,
  UniversiteCandidaturesParams,
  UniversiteCandidaturesResponse,
  HistoriqueStats
} from "../../types"

export const evaluateurHistoriqueApi = {
  // Get treated candidatures history
  listCandidatures: async (
    params?: HistoriqueCandidaturesParams
  ): Promise<PaginatedResponse<HistoriqueCandidatureItem>> => {
    const { data } = await apiClient.get("/evaluateur/historique/candidatures", { params })
    return data
  },

  // Get university statistics for a candidature
  getUniversityStats: async (id: number) => {
    const { data } = await apiClient.get(`/evaluateur/candidatures/${id}/university-stats`)
    return data
  },

  // Get university history for a candidature
  getUniversityHistory: async (id: number) => {
    const { data } = await apiClient.get(`/evaluateur/candidatures/${id}/university-history`)
    return data
  },

  // List university statistics (historique page)
  listUniversites: async (
    params?: UniversiteStatsParams
  ): Promise<UniversiteStatsResponse> => {
    const { data } = await apiClient.get("/evaluateur/historique/universites", { params })
    return data
  },

  // Get candidatures for a specific university (historique page)
  getUniversiteCandidatures: async (
    universiteId: number,
    params?: UniversiteCandidaturesParams
  ): Promise<UniversiteCandidaturesResponse> => {
    const { data } = await apiClient.get(`/evaluateur/historique/universites/${universiteId}/candidatures`, { params })
    return data
  },

  // Get summary statistics
  getStats: async (): Promise<ApiResponse<HistoriqueStats>> => {
    const { data } = await apiClient.get("/evaluateur/historique/stats")
    return data
  }
}
