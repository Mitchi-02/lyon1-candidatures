import apiClient from "@/lib/apiClient"
import type { ApiResponse } from "../../types"

export interface StatsFilters {
  session_id?: number
  type_id?: number
  date_debut?: string
  date_fin?: string
}

// GET /responsable/stats response
export interface DashboardStatsResponse {
  overview: {
    total_candidatures: number
    evaluation_percentage: string
    categorized: number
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
    total: number
    treated: number
    evaluated: number
    progress: string
  }[]
  recent_activity: {
    id: number
    candidat: { id: number; nom: string; prenom: string } | null
    session: { id: number; nom: string } | null
    evaluateur: { id: number; nom: string; prenom: string } | null
    statut: string | null
    categorie: string | null
    evaluation: string | null
    updated_at: string | null
  }[]
}

// GET /responsable/stats/detailed response
export interface DetailedStatsResponse {
  session_comparison: {
    by_type: {
      type_id: number | null
      type: string | null
      total: number
      evaluated: number
      categorized: number
      accepted: number
      rejected: number
      pending: number
      acceptance_rate: string
    }[]
    totals: {
      total: number
      accepted: number
      rejected: number
      pending: number
    }
  }
  evaluators_workload: {
    evaluateur_id: number
    nom: string
    prenom: string
    assigned: number
    treated: number
    pending: number
    workload_percentage: string
    completion_rate: string
  }[]
  university_stats: {
    universite_id: number
    nom: string
    pays: string | null
    candidatures_current_year: number
    candidatures_previous_years: number
    recruited: number
    success_rate: string
  }[]
  geographic_distribution: {
    pays: string | null
    count: number
    percentage: string
  }[]
  diploma_levels: {
    niveau_id: number | null
    niveau: string | null
    count: number
    percentage: string
  }[]
}

export const responsableStatsApi = {
  getDashboardStats: async (params?: StatsFilters): Promise<ApiResponse<DashboardStatsResponse>> => {
    const { data } = await apiClient.get("/responsable/stats", { params })
    return data
  },

  getDetailedStats: async (params?: StatsFilters): Promise<ApiResponse<DetailedStatsResponse>> => {
    const { data } = await apiClient.get("/responsable/stats/detailed", { params })
    return data
  }
}
