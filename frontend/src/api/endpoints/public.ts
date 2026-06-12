import apiGuest from "@/lib/apiGuest"
import type {
  TypeCandidature,
  SessionStatus,
  RefusalReason,
  Categorie,
  Evaluation,
  Universite,
  Niveau,
  BilanRecommandation,
  Statut
} from "@/api/types"

export const publicApi = {
  getSessionTypes: () => apiGuest.get<{ data: TypeCandidature[] }>("/public/session-types"),

  getSessionStatuses: () => apiGuest.get<{ data: SessionStatus[] }>("/public/session-statuses"),

  getRefusalReasons: () => apiGuest.get<{ data: RefusalReason[] }>("/public/refusal-reasons"),

  getCandidatureCategories: () => apiGuest.get<{ data: Categorie[] }>("/public/candidature-categories"),

  getCandidatureEvaluations: () => apiGuest.get<{ data: Evaluation[] }>("/public/candidature-evaluations"),

  getCandidatureStatuts: () => apiGuest.get<{ data: Statut[] }>("/public/candidature-statuts"),

  getUniversites: () => apiGuest.get<{ data: Universite[] }>("/public/universites"),

  getNiveaux: () => apiGuest.get<{ data: Niveau[] }>("/public/niveaux"),

  getBilanRecommandations: () => apiGuest.get<{ data: BilanRecommandation[] }>("/public/bilan-recommandations")
}
