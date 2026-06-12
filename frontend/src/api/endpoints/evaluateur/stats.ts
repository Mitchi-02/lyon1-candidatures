import apiClient from "@/lib/apiClient"
import type { ApiResponse } from "../../types"

export interface EvaluateurStatsFilters {
  session_id?: number
  type_id?: number
  date_debut?: string
  date_fin?: string
}

export interface EvaluateurDashboardStatsResponse {
  overview: {
    assigned: number
    completion_percentage: string
    categorized: number
    evaluated: number
    pending: number
    accepted: number
    rejected: number
  }
  rejection_analysis: {
    reason_id: number | null
    reason: string | null
    count: number
    percentage: string
  }[]
  categorization_distribution: {
    categorie_id: number | null
    categorie: string | null
    count: number
    percentage: string
  }[]
  sessions: {
    id: number
    nom: string
    date_debut: string | null
    date_fin: string | null
    type: string | null
    status: string | null
    assigned: number
    treated: number
    evaluated: number
    progress: string
  }[]
  recent_activity: {
    id: number
    candidat: { id: number; nom: string; prenom: string } | null
    session: { id: number; nom: string } | null
    statut: string | null
    categorie: string | null
    evaluation: string | null
    updated_at: string | null
  }[]
}

export const evaluateurStatsApi = {
  getDashboardStats: async (params?: EvaluateurStatsFilters): Promise<ApiResponse<EvaluateurDashboardStatsResponse>> => {
    const { data } = await apiClient.get("/evaluateur/stats", { params })
    return data
  }
}
