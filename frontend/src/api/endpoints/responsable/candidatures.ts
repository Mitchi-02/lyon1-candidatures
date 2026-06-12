import apiClient from "@/lib/apiClient"
import type {
  ApiResponse,
  CandidatureListItem,
  CandidatureWithRelations,
  CandidatureUpdateData,
  CandidaturesFiltersParams,
  PaginatedResponse,
  AnnotationUpdatePayload,
  CandidatDetail
} from "../../types"

export const responsableCandidaturesApi = {
  list: async (params?: CandidaturesFiltersParams): Promise<PaginatedResponse<CandidatureListItem>> => {
    const { data } = await apiClient.get("/responsable/candidatures", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<CandidatureWithRelations>> => {
    const { data } = await apiClient.get(`/responsable/candidatures/${id}`)
    return data
  },

  update: async (id: number, payload: CandidatureUpdateData): Promise<ApiResponse<CandidatureWithRelations>> => {
    const { data } = await apiClient.patch(`/responsable/candidatures/${id}`, payload)
    return data
  },

  updateAnnotation: async (id: number, payload: AnnotationUpdatePayload): Promise<ApiResponse<CandidatDetail>> => {
    const { data } = await apiClient.patch(`/responsable/candidatures/${id}/annotation`, payload)
    return data
  },

  stats: async (session_id: number): Promise<{ data: CandidatureStats }> => {
    const { data } = await apiClient.get("/responsable/candidatures/stats", { params: { session_id } })
    return data
  },

  getUniversityStats: async (id: number) => {
    const { data } = await apiClient.get(`/responsable/candidatures/${id}/university-stats`)
    return data
  },

  getUniversityHistory: async (id: number) => {
    const { data } = await apiClient.get(`/responsable/candidatures/${id}/university-history`)
    return data
  },

  distribute: async (config: DistributionConfig): Promise<{ data: DistributionResult }> => {
    const { data } = await apiClient.post("/responsable/candidatures/distribute", config)
    return data
  }
}

export interface DistributionConfig {
  session_id: number
  distribution: { evaluateur_id: number; count: number }[]
  mode: "unassigned" | "all"
}

export interface DistributionResult {
  updated: number
  total: number
}

export interface CandidatureStats {
  total: number
  unassigned: number
  categorized: number
  evaluated: number
  percentages: {
    categorized: string
    evaluated: string
    unassigned: string
  }
  by_statut: { statut_id: number; statut_nom: string; count: number }[]
  by_categorie: { categorie_id: number; categorie_nom: string; count: number }[]
  by_evaluateur: {
    evaluateur_id: number | null
    evaluateur_nom: string
    count: number
    percentage: string
  }[]
}
