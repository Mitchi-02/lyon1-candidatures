import { Statut } from "@/api"

export interface Evaluator {
  id: string
  name: string
  avatar?: string
  initials: string
}

export interface Evaluation {
  id: number
  nom: string
}

export interface Candidature {
  id: string
  apiId: number
  candidateName: string
  candidateProgram?: string
  evaluator?: Evaluator
  status: Statut
  categorieId?: number
  evaluationId?: number | null
  evaluation?: Evaluation | null
}
