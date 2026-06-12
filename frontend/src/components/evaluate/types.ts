// Statuts de candidature (en_attente, en_cours, categorisee, evaluee)
export type StatutCandidature = "en_attente" | "en_cours" | "categorisee" | "evaluee"

// Bilan recommandation (mitigée, positive, très positive)
export type BilanRecommandation = "mitigee" | "positive" | "tres_positive"

// Niveaux de compétence (passable, bien, très bien)
export type NiveauCompetence = "passable" | "bien" | "tres_bien"

// Niveaux de langue
export type NiveauLangue = "a1" | "a2" | "b1" | "b2" | "c1" | "c2"

// Catégories (Oui++, Oui, Peut-être, Non, Hors profil)
export type Categorie = "oui++" | "oui" | "peut-etre" | "non" | "hors_profil"

export interface Universite {
  id: number
  nom: string
  pays: string | null
}

// Statistiques université pour la session (matches backend UniversityStats)
export interface StatistiquesUniversite {
  universite: Universite
  candidatures_annee_courante: number
  candidatures_annees_precedentes: number
  recrutes: number
  niveau: string
  commentaires: string[]
}

// Candidature d'une université (matches backend UniversityHistoryEntry)
export interface CandidatureUniversite {
  candidat_nom: string
  candidat_prenom: string
  annee: number | null
  niveau: string | null
  moyenne: string | null
}

export interface DonneesCandidature {
  id: string
  nom: string
  prenom: string
  reference: string
  statut: StatutCandidature
  dateDepot: string
  photoUrl: string
}

export interface DonneesAnnotation {
  // Informations personnelles & dernier diplôme
  age: number | null
  diplome_annee: number | null
  diplome_universite_id: number | null
  diplome_formation: string
  diplome_niveau_id: number | null
  diplome_moyenne: string

  // Année en cours
  en_cesure: boolean
  annee_universite_id: number | null
  annee_formation: string
  annee_niveau_id: number | null

  // Détails niveau
  rang: string
  moyenne: string
  nb_absences_injustifiees: number | null

  // Niveaux compétences (stored in caracteristiques)
  niveauData: string
  niveauDev: string

  // Langues
  niveau_langues: string
  scoreGlobal: string

  // Recommandations
  bilan_recommandations_id: number | null
  labelisation: boolean
}

export const statutCandidatureConfig: Record<StatutCandidature, { label: string; variant: "warning" | "info" | "success" | "default" }> = {
  en_attente: { label: "En attente", variant: "warning" },
  en_cours: { label: "En cours", variant: "info" },
  categorisee: { label: "Catégorisée", variant: "default" },
  evaluee: { label: "Évaluée", variant: "success" }
}

export const niveauCompetenceOptions: Array<{ value: NiveauCompetence; label: string }> = [
  { value: "passable", label: "Passable" },
  { value: "bien", label: "Bien" },
  { value: "tres_bien", label: "Très bien" }
]

export const bilanRecommandationOptions: Array<{ value: BilanRecommandation; label: string }> = [
  { value: "mitigee", label: "Mitigée" },
  { value: "positive", label: "Positive" },
  { value: "tres_positive", label: "Très positive" }
]

export const niveauOptions = [
  { value: "", label: "Sélectionner" },
  { value: "m1", label: "M1" },
  { value: "m2", label: "M2" },
  { value: "ingenieur", label: "Nème année ingénieur" }
]

export const niveauLangueOptions: Array<{ value: NiveauLangue; label: string }> = [
  { value: "a1", label: "A1" },
  { value: "a2", label: "A2" },
  { value: "b1", label: "B1" },
  { value: "b2", label: "B2" },
  { value: "c1", label: "C1" },
  { value: "c2", label: "C2" }
]

export const categorieOptions: Categorie[] = ["oui++", "oui", "peut-etre", "non"]

export const categorieLabels: Record<Categorie, string> = {
  "oui++": "OUI++",
  "oui": "OUI",
  "peut-etre": "PEUT-ÊTRE",
  "non": "NON",
  "hors_profil": "Hors profil"
}

export const categorieDescriptions: Record<Categorie, string> = {
  "oui++": "Candidature excellente, à retenir en priorité",
  "oui": "Bonne candidature, à retenir",
  "peut-etre": "Candidature à examiner selon les places disponibles",
  "non": "Candidature non retenue",
  "hors_profil": "Candidature ne correspondant pas au profil recherché"
}
