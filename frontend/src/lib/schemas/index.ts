import { z } from "zod"

// Shared schema for simple entities with nom only
const nomSchema = z.object({
  nom: z.string().min(1, "Le nom est requis")
})

// Niveau schemas
export const niveauCreateSchema = nomSchema
export const niveauUpdateSchema = nomSchema
export type NiveauCreateFormData = z.infer<typeof niveauCreateSchema>
export type NiveauUpdateFormData = z.infer<typeof niveauUpdateSchema>

// BilanRecommandation schemas
export const bilanRecommandationCreateSchema = nomSchema
export const bilanRecommandationUpdateSchema = nomSchema
export type BilanRecommandationCreateFormData = z.infer<typeof bilanRecommandationCreateSchema>
export type BilanRecommandationUpdateFormData = z.infer<typeof bilanRecommandationUpdateSchema>

// Statut schemas
export const statutCreateSchema = nomSchema
export const statutUpdateSchema = nomSchema
export type StatutCreateFormData = z.infer<typeof statutCreateSchema>
export type StatutUpdateFormData = z.infer<typeof statutUpdateSchema>

// SessionStatus schemas
export const sessionStatusCreateSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  is_default: z.boolean()
})
export const sessionStatusUpdateSchema = z.object({
  nom: z.string().min(1, "Le nom est requis").optional(),
  is_default: z.boolean().optional()
})
export type SessionStatusCreateFormData = z.infer<typeof sessionStatusCreateSchema>
export type SessionStatusUpdateFormData = z.infer<typeof sessionStatusUpdateSchema>

// RefusalReason schemas
export const refusalReasonCreateSchema = nomSchema
export const refusalReasonUpdateSchema = nomSchema
export type RefusalReasonCreateFormData = z.infer<typeof refusalReasonCreateSchema>
export type RefusalReasonUpdateFormData = z.infer<typeof refusalReasonUpdateSchema>

// Evaluation schemas
export const evaluationCreateSchema = nomSchema
export const evaluationUpdateSchema = nomSchema
export type EvaluationCreateFormData = z.infer<typeof evaluationCreateSchema>
export type EvaluationUpdateFormData = z.infer<typeof evaluationUpdateSchema>

// Categorie schemas
export const categorieCreateSchema = nomSchema
export const categorieUpdateSchema = nomSchema
export type CategorieCreateFormData = z.infer<typeof categorieCreateSchema>
export type CategorieUpdateFormData = z.infer<typeof categorieUpdateSchema>

// TypeCandidature schemas
export const typeCandidatureCreateSchema = nomSchema
export const typeCandidatureUpdateSchema = nomSchema
export type TypeCandidatureCreateFormData = z.infer<typeof typeCandidatureCreateSchema>
export type TypeCandidatureUpdateFormData = z.infer<typeof typeCandidatureUpdateSchema>

// Universite schemas
export const universiteCreateSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  pays: z.string().optional()
})

export const universiteUpdateSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  pays: z.string().optional()
})

export type UniversiteCreateFormData = z.infer<typeof universiteCreateSchema>
export type UniversiteUpdateFormData = z.infer<typeof universiteUpdateSchema>

// Formation schemas
export const formationCreateSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  niveau_id: z.number().int().positive("Le niveau est requis"),
  responsable_id: z.number().int().positive("Le responsable est requis"),
  caracteristiques: z.string().optional()
})

export const formationUpdateSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  niveau_id: z.number().int().positive("Le niveau est requis"),
  responsable_id: z.number().int().positive("Le responsable est requis"),
  caracteristiques: z.string().optional()
})

export type FormationCreateFormData = z.infer<typeof formationCreateSchema>
export type FormationUpdateFormData = z.infer<typeof formationUpdateSchema>

// User schemas
export const userFormSchema = z
  .object({
    nom: z.string().min(1, "Le nom est requis"),
    prenom: z.string().min(1, "Le prénom est requis"),
    email: z.string().email({ message: "Email invalide" }),
    password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères").optional().or(z.literal("")),
    confirmPassword: z.string().optional().or(z.literal("")),
    role_id: z.number({ message: "Le rôle est requis" }),
    formation_id: z.number().int().positive().nullable().optional()
  })
  .refine(
    (data) => {
      if (data.password || data.confirmPassword) {
        return data.password === data.confirmPassword
      }
      return true
    },
    {
      message: "Les mots de passe ne correspondent pas",
      path: ["confirmPassword"]
    }
  )

export type UserFormData = z.infer<typeof userFormSchema>

// Session schemas
export const sessionFormSchema = z
  .object({
    nom: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
    date_debut: z.string().min(1, "La date de début est requise"),
    date_fin: z.string().min(1, "La date de fin est requise"),
    type_id: z.number().int().positive("Le type est requis"),
    formation_id: z.number().int().positive("La formation est requise"),
    responsable_id: z.number().int().positive("Le responsable est requis"),
    evaluateurs_ids: z.array(z.number().int().positive())
  })
  .refine(
    (data) => {
      if (data.date_debut && data.date_fin) {
        return new Date(data.date_fin) > new Date(data.date_debut)
      }
      return true
    },
    {
      message: "La date de fin doit être postérieure à la date de début",
      path: ["date_fin"]
    }
  )

export type SessionFormData = z.infer<typeof sessionFormSchema>

// Responsable Session schemas (without formation_id/responsable_id)
export const responsableSessionFormSchema = z
  .object({
    nom: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
    date_debut: z.string().min(1, "La date de début est requise"),
    date_fin: z.string().min(1, "La date de fin est requise"),
    type_id: z.number().int().positive("Le type est requis"),
    status_id: z.number().int().positive().optional(),
    evaluateurs_ids: z.array(z.number().int().positive()),
    distribution_mode: z.enum(["round_robin", "responsable", "none"]).optional()
  })
  .refine(
    (data) => {
      if (data.date_debut && data.date_fin) {
        return new Date(data.date_fin) > new Date(data.date_debut)
      }
      return true
    },
    {
      message: "La date de fin doit être postérieure à la date de début",
      path: ["date_fin"]
    }
  )

export type ResponsableSessionFormData = z.infer<typeof responsableSessionFormSchema>
