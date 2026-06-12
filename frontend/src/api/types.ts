export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    page_size: number
    by_evaluation?: Record<string, number>
    totalPending?: number
  }
}

export interface PaginationParams {
  page?: number
  page_size?: number
  search?: string
}

export interface SessionsPaginationParams extends PaginationParams {
  type_id?: number
  year?: string
}

export interface ApiError {
  message: string
  statusCode: number
  errors?: Record<string, string[]>
}

export type UserRole = "responsable" | "evaluateur" | "admin"

// User/Profile types
export interface User {
  id: number
  nom: string
  prenom: string
  email: string
  role: {
    id: number
    nom: UserRole
  }
  formation_id: number | null
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface ProfileUpdatePayload {
  nom?: string
  prenom?: string
  email?: string
}

export interface PasswordChangePayload {
  current_password: string
  new_password: string
}

// Evaluateur types
export type Evaluateur = User

export interface EvaluateurCreatePayload {
  nom: string
  prenom: string
  email: string
  password: string
}

export interface EvaluateurUpdatePayload {
  nom: string
  prenom: string
  email: string
}

export interface MessageResponse {
  message: string
}

// Niveau types
export interface Niveau {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

export interface NiveauCreatePayload {
  nom: string
}

export interface NiveauUpdatePayload {
  nom?: string
}

// BilanRecommandation types
export interface BilanRecommandation {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

export interface BilanRecommandationCreatePayload {
  nom: string
}

export interface BilanRecommandationUpdatePayload {
  nom?: string
}

// Statut types
export interface Statut {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

export interface StatutCreatePayload {
  nom: string
}

export interface StatutUpdatePayload {
  nom?: string
}

// Evaluation types
export interface Evaluation {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

export interface EvaluationCreatePayload {
  nom: string
}

export interface EvaluationUpdatePayload {
  nom?: string
}

// Categorie types
export interface Categorie {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

export interface CategorieCreatePayload {
  nom: string
}

export interface CategorieUpdatePayload {
  nom?: string
}

// TypeCandidature types
export interface TypeCandidature {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

export interface TypeCandidatureCreatePayload {
  nom: string
}

export interface TypeCandidatureUpdatePayload {
  nom?: string
}

// Candidat types
export interface Candidat {
  id: number
  ine: string
  nom: string
  prenom: string
  email: string
}

export interface CandidatDetail extends Candidat {
  age: number | null
  diplome_annee: number | null
  diplome_universite_id: number | null
  diplome_formation: string | null
  diplome_niveau_id: number | null
  diplome_moyenne: string | null
  en_cesure: boolean | null
  annee_universite_id: number | null
  annee_formation: string | null
  annee_niveau_id: number | null
  bilan_recommandations_id: number | null
  labelisation: string | null
  personne_recommandation: string | null
  rang: string | null
  moyenne: string | null
  nb_absences_injustifiees: number | null
  niveau_langues: string | null
  caracteristiques: Record<string, unknown>
  // Resolved relations
  diplome_universite: { id: number; nom: string; pays: string | null } | null
  diplome_niveau: { id: number; nom: string } | null
  annee_universite: { id: number; nom: string; pays: string | null } | null
  annee_niveau: { id: number; nom: string } | null
  bilan_recommandation: { id: number; nom: string } | null
  created_at: string
  updated_at: string
}

export interface AnnotationUpdatePayload {
  age?: number | null
  diplome_annee?: number | null
  diplome_universite_id?: number | null
  diplome_formation?: string | null
  diplome_niveau_id?: number | null
  diplome_moyenne?: string | null
  en_cesure?: boolean
  annee_universite_id?: number | null
  annee_formation?: string | null
  annee_niveau_id?: number | null
  rang?: string | null
  moyenne?: string | null
  nb_absences_injustifiees?: number | null
  niveau_langues?: string | null
  bilan_recommandations_id?: number | null
  labelisation?: string | null
  caracteristiques?: Record<string, unknown>
}

// CandidatureStatut types
export interface CandidatureStatut {
  id: number
  nom: string
}

// CandidatureCategorie types
export interface CandidatureCategorie {
  id: number
  nom: string
}

// CandidatureEvaluation types
export interface CandidatureEvaluation {
  id: number
  nom: string
}

// CandidatureEvaluateur types
export interface CandidatureEvaluateur {
  id: number
  nom: string
  prenom: string
}

// Candidature API types
export interface CandidatureListItem {
  id: number
  candidat: Candidat | null
  session: { id: number; nom: string; date_debut?: string } | null
  evaluateur: CandidatureEvaluateur | null
  statut: CandidatureStatut
  categorie: CandidatureCategorie | null
  evaluation: CandidatureEvaluation | null
  type: TypeCandidature | null
  bordereau: string
  id_externe: string | null
  treated_at?: string | null
  created_at: string
  updated_at: string
}

export interface CandidaturesFiltersParams extends PaginationParams {
  session_id?: number
  evaluateur_id?: number
  statut_id?: number
  categorie_id?: number
  evaluation_id?: number
  type_id?: number
  categorized?: boolean // Filter to get only candidatures with categorie_id not null
}

export type CandidatureFiltersParams = CandidaturesFiltersParams

export interface CandidatureWithRelations extends Omit<CandidatureListItem, "candidat"> {
  candidat: CandidatDetail | null
  pdf_path?: string | null
  pdf_url?: string | null
}

export interface CandidatureUpdateData {
  evaluateur_id?: number | null
  statut_id?: number
  categorie_id?: number | null
  evaluation_id?: number | null
  refusal_reason_id?: number | null
  pdf_path?: string | null
  treated_at?: string | null
}

// Role types
export interface Role {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
}

// Universite types
export interface Universite {
  id: number
  nom: string
  pays?: string
  created_at?: string
  updated_at?: string
}

export interface UniversiteCreatePayload {
  nom: string
  pays?: string
}

export interface UniversiteUpdatePayload {
  nom?: string
  pays?: string
}

// Formation types
export interface Formation {
  id: number
  nom: string
  niveau_id: number
  responsable_id: number
  caracteristiques: string[]
  created_at?: string
  updated_at?: string
}

export interface FormationCreatePayload {
  nom: string
  niveau_id: number
  responsable_id: number
  caracteristiques: string[]
}

export interface FormationUpdatePayload {
  nom?: string
  niveau_id?: number
  responsable_id?: number
  caracteristiques?: string[]
}

// TypeSession types
export interface TypeSession {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
  deleted_at: string | null
}

// SessionStatus types
export interface SessionStatus {
  id: number
  nom: string
  is_default: boolean
  created_at?: string
  updated_at?: string
  deleted_at: string | null
}

export interface SessionStatusCreatePayload {
  nom: string
  is_default?: boolean
}

export interface SessionStatusUpdatePayload {
  nom?: string
  is_default?: boolean
}

// RefusalReason types
export interface RefusalReason {
  id: number
  nom: string
  created_at?: string
  updated_at?: string
  deleted_at: string | null
}

export interface RefusalReasonCreatePayload {
  nom: string
}

export interface RefusalReasonUpdatePayload {
  nom?: string
}

// Session types
export interface Session {
  id: number
  nom: string
  date_debut: string
  date_fin: string
  type_id: number
  status_id: number
  formation_id: number
  responsable_id: number
  created_at?: string
  updated_at?: string
  deleted_at: string | null
}

export interface SessionResponsable {
  id: number
  nom: string
  prenom: string
  email: string
  password?: string
  role_id: number
  formation_id: number | null
  created_at?: string
  updated_at?: string
  deleted_at: string | null
  role?: Role
}

export interface SessionFormation {
  id: number
  nom: string
  niveau_id: number
  responsable_id: number
  caracteristiques: string[]
  created_at?: string
  updated_at?: string
  deleted_at: string | null
}

export interface SessionEvaluateur {
  id: number
  nom: string
  prenom: string
  email: string
}

export interface SessionWithRelations {
  id: number
  nom: string
  date_debut: string
  date_fin: string
  type_id: number
  status_id: number
  formation_id: number
  responsable_id: number
  type: TypeSession | null
  status: SessionStatus | null
  formation: SessionFormation | null
  responsable: SessionResponsable | null
  evaluateurs: SessionEvaluateur[]
  candidatures_count?: number
  candidatures_with_pdf?: number
  candidatures_missing_pdf?: number
  created_at?: string
  updated_at?: string
  deleted_at: string | null
}

export interface SessionCreatePayload {
  nom: string
  date_debut: string
  date_fin: string
  type_id: number
  formation_id: number
  responsable_id: number
  evaluateurs_ids?: number[]
}

export interface SessionUpdatePayload {
  nom?: string
  date_debut?: string
  date_fin?: string
  type_id?: number
  status_id?: number
  formation_id?: number
  responsable_id?: number
  evaluateurs_ids?: number[]
}

// Responsable Session types - formation_id & responsable_id auto-populated
export type DistributionMode = "round_robin" | "responsable" | "none"

export interface ResponsableSessionCreatePayload {
  nom: string
  date_debut: string
  date_fin: string
  type_id: number
  evaluateurs_ids?: number[]
  distribution_mode?: DistributionMode
}

export interface ResponsableSessionUpdatePayload {
  nom?: string
  date_debut?: string
  date_fin?: string
  type_id?: number
  status_id?: number
  evaluateurs_ids?: number[]
  distribution_mode?: DistributionMode
}

// Evaluateur Historique types
export interface HistoriqueCandidaturesParams extends PaginationParams {
  session_id?: number
  categorie_id?: number
  evaluation_id?: number
  type_id?: number
  year?: string
  date_from?: string
  date_to?: string
  sort_by?: "treated_at" | "candidat_nom" | "session_nom"
  sort_order?: "asc" | "desc"
}

export interface HistoriqueCandidatureItem {
  id: number
  candidat: Candidat | null
  session: {
    id: number
    nom: string
    type: TypeSession | null
    date_debut: string
    date_fin: string
  } | null
  categorie: CandidatureCategorie | null
  evaluation: CandidatureEvaluation | null
  type: TypeCandidature | null
  bordereau: string
  id_externe: string | null
  treated_at: string
  created_at: string
  updated_at: string
}

export interface UniversiteStatsParams extends PaginationParams {
  session_id?: number
  scope?: "self" | "all"
  year?: string
  type_id?: number
  sort_by?: "nom" | "candidatures_total" | "candidatures_accepted" | "acceptance_rate"
  sort_order?: "asc" | "desc"
}

export interface UniversiteStatistics {
  candidatures_current_year: number
  candidatures_previous_years: number
  candidatures_total: number
  candidatures_accepted: number
  candidatures_refused: number
  candidatures_pending: number
  acceptance_rate: number
}

export interface NiveauBreakdown {
  niveau: Niveau
  count: number
  accepted: number
}

export interface UniversiteStatsItem {
  universite: Universite
  statistics: UniversiteStatistics
  levels_breakdown: NiveauBreakdown[]
  comments?: string
}

export interface UniversiteStatsAggregates {
  total_candidatures: number
  total_accepted: number
  total_refused: number
  overall_acceptance_rate: number
  universities_count: number
}

export interface UniversiteStatsResponse {
  data: UniversiteStatsItem[]
  meta: {
    total: number
    page: number
    page_size: number
  }
  aggregates: UniversiteStatsAggregates
}

export interface UniversiteCandidaturesParams extends PaginationParams {
  session_id?: number
  scope?: "self" | "all"
  year?: string
  categorie_id?: number
  evaluation_id?: number
}

export interface UniversiteCandidatureItem {
  id: number
  candidat: Candidat | null
  session: { id: number; nom: string } | null
  diplome_annee: number | null
  diplome_niveau: Niveau | null
  diplome_moyenne: number | null
  categorie: CandidatureCategorie | null
  evaluation: CandidatureEvaluation | null
  evaluateur: CandidatureEvaluateur | null
}

export interface UniversiteCandidaturesResponse {
  data: UniversiteCandidatureItem[]
  meta: {
    total: number
    page: number
    page_size: number
  }
  universite: Universite
}

export interface HistoriqueStats {
  total_candidatures_treated: number
  candidatures_by_category: {
    oui_plus_plus: number
    oui: number
    peut_etre: number
    non: number
  }
  candidatures_by_evaluation: {
    accepted: number
    refused: number
    pending: number
  }
  sessions_participated: number
  universities_encountered: number
  average_per_session: number
}
