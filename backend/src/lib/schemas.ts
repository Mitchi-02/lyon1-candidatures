import { z } from "zod";

export const AuthSchema = z.object({
    role: z.enum(["responsable", "evaluateur", "admin"]),
});

export type AuthInput = z.infer<typeof AuthSchema>;

export const paginationSchema = z.object({
    page: z.coerce
        .number({
            error: "Expected number",
        })
        .positive()
        .optional(),
    page_size: z.coerce
        .number({
            error: "Expected number",
        })
        .positive()
        .optional(),
});

export type Pagination = z.infer<typeof paginationSchema>;

export const paginationQuerySchema = paginationSchema.extend({
    search: z.string().optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const sessionsPaginationQuerySchema = paginationQuerySchema.extend({
    type_id: z.coerce.number().int().positive().optional(),
    year: z.string().optional(),
});

export type SessionsPaginationQuery = z.infer<
    typeof sessionsPaginationQuerySchema
>;

export const usersPaginationQuerySchema = paginationQuerySchema.extend({
    role_id: z.coerce.number().int().positive().optional(),
});

export type UsersPaginationQuery = z.infer<typeof usersPaginationQuerySchema>;

// --- Profile Schemas ---

export const ProfileUpdateSchema = z
    .object({
        nom: z.string().min(1).optional(),
        prenom: z.string().min(1).optional(),
        email: z.email().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

export const ProfilePasswordSchema = z.object({
    current_password: z.string().min(6),
    new_password: z.string().min(6),
});

export type ProfilePasswordInput = z.infer<typeof ProfilePasswordSchema>;

// --- Session Schemas ---

export const CreateSessionSchema = z
    .object({
        nom: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
        date_debut: z.coerce.date(),
        date_fin: z.coerce.date(),
        type_id: z.number().int().positive(),
        evaluateurs_ids: z
            .array(z.number().int().positive())
            .optional()
            .default([]),
        distribution_mode: z
            .enum(["round_robin", "responsable", "none"])
            .optional()
            .default("round_robin"),
    })
    .refine((data) => data.date_fin > data.date_debut, {
        message: "La date de fin doit être postérieure à la date de début",
        path: ["date_fin"],
    });

export type CreateSessionInput = z.infer<typeof CreateSessionSchema>;

export const UpdateSessionSchema = z
    .object({
        nom: z
            .string()
            .min(3, "Le nom doit contenir au moins 3 caractères")
            .optional(),
        date_debut: z.coerce.date().optional(),
        date_fin: z.coerce.date().optional(),
        type_id: z.number().int().positive().optional(),
        status_id: z.number().int().positive().optional(),
        evaluateurs_ids: z.array(z.number().int().positive()).optional(),
        distribution_mode: z
            .enum(["round_robin", "responsable", "none"])
            .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    })
    .refine(
        (data) => {
            if (data.date_debut && data.date_fin) {
                return data.date_fin > data.date_debut;
            }
            return true;
        },
        {
            message: "La date de fin doit être postérieure à la date de début",
            path: ["date_fin"],
        },
    );

export type UpdateSessionInput = z.infer<typeof UpdateSessionSchema>;

export const AdminCreateSessionSchema = CreateSessionSchema.safeExtend({
    formation_id: z.number().int().positive(),
    responsable_id: z.number().int().positive(),
});

export type AdminCreateSessionInput = z.infer<typeof AdminCreateSessionSchema>;

export const AdminUpdateSessionSchema = UpdateSessionSchema.safeExtend({
    formation_id: z.number().int().positive().optional(),
    responsable_id: z.number().int().positive().optional(),
});

export type AdminUpdateSessionInput = z.infer<typeof AdminUpdateSessionSchema>;

// --- Evaluateur Schemas ---

export const EvaluateurCreateSchema = z.object({
    nom: z.string().min(1),
    prenom: z.string().min(1),
    email: z.email(),
    password: z.string().min(6),
});

export type EvaluateurCreateInput = z.infer<typeof EvaluateurCreateSchema>;

export const EvaluateurUpdateSchema = z
    .object({
        nom: z.string().min(1).optional(),
        prenom: z.string().min(1).optional(),
        email: z.email().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

export type EvaluateurUpdateInput = z.infer<typeof EvaluateurUpdateSchema>;

// --- Shared schema for simple entities with nom only ---

const nomCreateSchema = z.object({
    nom: z.string().min(1),
});

const nomUpdateSchema = z
    .object({
        nom: z.string().min(1).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

// Niveau schemas
export const NiveauCreateSchema = nomCreateSchema;
export type NiveauCreateInput = z.infer<typeof NiveauCreateSchema>;
export const NiveauUpdateSchema = nomUpdateSchema;
export type NiveauUpdateInput = z.infer<typeof NiveauUpdateSchema>;

// BilanRecommandation schemas
export const BilanRecommandationCreateSchema = nomCreateSchema;
export type BilanRecommandationCreateInput = z.infer<
    typeof BilanRecommandationCreateSchema
>;
export const BilanRecommandationUpdateSchema = nomUpdateSchema;
export type BilanRecommandationUpdateInput = z.infer<
    typeof BilanRecommandationUpdateSchema
>;

// Statut schemas
export const StatutCreateSchema = nomCreateSchema;
export type StatutCreateInput = z.infer<typeof StatutCreateSchema>;
export const StatutUpdateSchema = nomUpdateSchema;
export type StatutUpdateInput = z.infer<typeof StatutUpdateSchema>;

// SessionStatus schemas
export const SessionStatusCreateSchema = nomCreateSchema;
export type SessionStatusCreateInput = z.infer<
    typeof SessionStatusCreateSchema
>;
export const SessionStatusUpdateSchema = nomUpdateSchema;
export type SessionStatusUpdateInput = z.infer<
    typeof SessionStatusUpdateSchema
>;

// RefusalReason schemas
export const RefusalReasonCreateSchema = nomCreateSchema;
export type RefusalReasonCreateInput = z.infer<
    typeof RefusalReasonCreateSchema
>;
export const RefusalReasonUpdateSchema = nomUpdateSchema;
export type RefusalReasonUpdateInput = z.infer<
    typeof RefusalReasonUpdateSchema
>;

// Evaluation schemas
export const EvaluationCreateSchema = nomCreateSchema;
export type EvaluationCreateInput = z.infer<typeof EvaluationCreateSchema>;
export const EvaluationUpdateSchema = nomUpdateSchema;
export type EvaluationUpdateInput = z.infer<typeof EvaluationUpdateSchema>;

// Categorie schemas
export const CategorieCreateSchema = nomCreateSchema;
export type CategorieCreateInput = z.infer<typeof CategorieCreateSchema>;
export const CategorieUpdateSchema = nomUpdateSchema;
export type CategorieUpdateInput = z.infer<typeof CategorieUpdateSchema>;

// TypeCandidature schemas
export const TypeCandidatureCreateSchema = nomCreateSchema;
export type TypeCandidatureCreateInput = z.infer<
    typeof TypeCandidatureCreateSchema
>;
export const TypeCandidatureUpdateSchema = nomUpdateSchema;
export type TypeCandidatureUpdateInput = z.infer<
    typeof TypeCandidatureUpdateSchema
>;

// --- Universite Schemas ---

export const UniversiteCreateSchema = z.object({
    nom: z.string().min(1),
    pays: z.string().optional(),
});

export type UniversiteCreateInput = z.infer<typeof UniversiteCreateSchema>;

export const UniversiteUpdateSchema = z
    .object({
        nom: z.string().min(1).optional(),
        pays: z.string().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

export type UniversiteUpdateInput = z.infer<typeof UniversiteUpdateSchema>;

// --- Formation Schemas ---

export const FormationCreateSchema = z.object({
    nom: z.string().min(1),
    niveau_id: z.number().int().positive(),
    responsable_id: z.number().int().positive(),
    caracteristiques: z.array(z.string()),
});

export type FormationCreateInput = z.infer<typeof FormationCreateSchema>;

export const FormationUpdateSchema = z
    .object({
        nom: z.string().min(1).optional(),
        niveau_id: z.number().int().positive().optional(),
        responsable_id: z.number().int().positive().optional(),
        caracteristiques: z.array(z.string()).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

export type FormationUpdateInput = z.infer<typeof FormationUpdateSchema>;

// --- User Schemas ---

export const UserCreateSchema = z.object({
    nom: z.string().min(1, "Le nom est requis"),
    prenom: z.string().min(1, "Le prénom est requis"),
    email: z.string().email({ message: "Email invalide" }),
    password: z
        .string()
        .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
    role_id: z.number().int().positive("Le rôle est requis"),
    formation_id: z.number().int().positive().nullable().optional(),
});

export type UserCreateInput = z.infer<typeof UserCreateSchema>;

export const UserUpdateSchema = z
    .object({
        nom: z.string().min(1, "Le nom est requis").optional(),
        prenom: z.string().min(1, "Le prénom est requis").optional(),
        email: z.string().email({ message: "Email invalide" }).optional(),
        role_id: z.number().int().positive("Le rôle est requis").optional(),
        formation_id: z.number().int().positive().nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

export type UserUpdateInput = z.infer<typeof UserUpdateSchema>;

// --- Candidature Schemas ---

export const CandidatureFiltersSchema = paginationQuerySchema.extend({
    session_id: z.coerce.number().int().positive().optional(),
    evaluateur_id: z.coerce.number().int().positive().optional(),
    statut_id: z.coerce.number().int().positive().optional(),
    categorie_id: z.coerce.number().int().nonnegative().optional(),
    evaluation_id: z.coerce.number().int().positive().optional(),
    type_id: z.coerce.number().int().positive().optional(),
    categorized: z.coerce.boolean().optional(), // Filter to get only categorized candidatures (categorie_id not null)
});

export type CandidatureFiltersInput = z.infer<typeof CandidatureFiltersSchema>;

export const CandidatureCreateSchema = z.object({
    candidat_id: z.number().int().positive("L'ID du candidat est requis"),
    session_id: z.number().int().positive("L'ID de la session est requis"),
    evaluateur_id: z.number().int().positive().nullable().optional(),
    statut_id: z.number().int().positive("L'ID du statut est requis"),
    categorie_id: z.number().int().positive().nullable().optional(),
    evaluation_id: z.number().int().positive().nullable().optional(),
    bordereau: z.string().min(1, "Le bordereau est requis"),
    pdf_path: z.string().nullable().optional(),
    id_externe: z.string().nullable().optional(),
    type_id: z.number().int().positive("L'ID du type est requis"),
});

export type CandidatureCreateInput = z.infer<typeof CandidatureCreateSchema>;

export const CandidatureUpdateSchema = z
    .object({
        evaluateur_id: z.number().int().positive().nullable().optional(),
        statut_id: z.number().int().positive().optional(),
        categorie_id: z.number().int().positive().nullable().optional(),
        evaluation_id: z.number().int().positive().nullable().optional(),
        refusal_reason_id: z.number().int().positive().nullable().optional(),
        pdf_path: z.string().nullable().optional(),
        treated_at: z.coerce.date().nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Au moins un champ est requis",
    });

export type CandidatureUpdateInput = z.infer<typeof CandidatureUpdateSchema>;

export const CandidatureStatsQuerySchema = z.object({
    session_id: z.coerce
        .number()
        .int()
        .positive("L'ID de la session est requis"),
});

export type CandidatureStatsQueryInput = z.infer<
    typeof CandidatureStatsQuerySchema
>;

// --- Distribution Schema ---

export const DistributeCandidaturesSchema = z.object({
    session_id: z.number().int().positive("L'ID de la session est requis"),
    distribution: z
        .array(
            z.object({
                evaluateur_id: z.number().int().positive(),
                count: z.number().int().nonnegative(),
            }),
        )
        .min(1, "Au moins un évaluateur est requis"),
    mode: z.enum(["unassigned", "all"]),
});

export type DistributeCandidaturesInput = z.infer<
    typeof DistributeCandidaturesSchema
>;

// --- Candidat Annotation Schema ---

export const CandidatAnnotationUpdateSchema = z.object({
    age: z.number().int().min(15).max(99).nullable().optional(),
    diplome_annee: z.number().int().min(1950).max(2100).nullable().optional(),
    diplome_universite_id: z.number().int().positive().nullable().optional(),
    diplome_formation: z.string().max(255).nullable().optional(),
    diplome_niveau_id: z.number().int().positive().nullable().optional(),
    diplome_moyenne: z.string().max(50).nullable().optional(),
    en_cesure: z.boolean().optional(),
    annee_universite_id: z.number().int().positive().nullable().optional(),
    annee_formation: z.string().max(255).nullable().optional(),
    annee_niveau_id: z.number().int().positive().nullable().optional(),
    rang: z.string().max(50).nullable().optional(),
    moyenne: z.string().max(50).nullable().optional(),
    nb_absences_injustifiees: z.number().int().min(0).nullable().optional(),
    niveau_langues: z.string().max(50).nullable().optional(),
    bilan_recommandations_id: z.number().int().positive().nullable().optional(),
    labelisation: z.string().max(255).nullable().optional(),
    caracteristiques: z.record(z.string(), z.unknown()).optional(),
});

export type CandidatAnnotationUpdateInput = z.infer<
    typeof CandidatAnnotationUpdateSchema
>;
