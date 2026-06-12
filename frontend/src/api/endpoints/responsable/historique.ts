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

// Extend candidatures params with evaluateur_id for responsable
interface ResponsableHistoriqueCandidaturesParams extends HistoriqueCandidaturesParams {
  evaluateur_id?: number
}

// Responsable historique uses same response types but different data scope (formation-wide)
// No scope filter needed since responsable always sees all evaluateurs
type ResponsableUniversiteStatsParams = Omit<UniversiteStatsParams, "scope">

export const responsableHistoriqueApi = {
  // Get treated candidatures history (formation-wide)
  listCandidatures: async (
    params?: ResponsableHistoriqueCandidaturesParams
  ): Promise<PaginatedResponse<HistoriqueCandidatureItem>> => {
    const { data } = await apiClient.get("/responsable/historique/candidatures", { params })
    return data
  },

  // List university statistics (formation-wide)
  listUniversites: async (
    params?: ResponsableUniversiteStatsParams
  ): Promise<UniversiteStatsResponse> => {
    const { data } = await apiClient.get("/responsable/historique/universites", { params })
    return data
  },

  // Get candidatures for a specific university
  getUniversiteCandidatures: async (
    universiteId: number,
    params?: UniversiteCandidaturesParams
  ): Promise<UniversiteCandidaturesResponse> => {
    const { data } = await apiClient.get(`/responsable/historique/universites/${universiteId}/candidatures`, { params })
    return data
  },

  // Get summary statistics
  getStats: async (): Promise<ApiResponse<HistoriqueStats>> => {
    const { data } = await apiClient.get("/responsable/historique/stats")
    return data
  }
}
