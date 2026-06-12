import {
    roles,
    users,
    candidatures,
    candidats,
    sessions,
    statuts,
    categories,
    evaluations,
    TypesCandidatures,
    universites,
    niveaux,
    sessionStatuses,
    refusalReasons,
    bilanRecommandations,
} from ".";

export type UserRecord = typeof users.$inferSelect;
export type UserRole = typeof roles.$inferSelect;
export type UserRecordWithRole = UserRecord & { role: UserRole };
export type UserWithRoleJoin = {
    users: UserRecord;
    roles: typeof roles.$inferSelect;
};

// Candidature types
export type CandidatureRecord = typeof candidatures.$inferSelect;
export type CandidatRecord = typeof candidats.$inferSelect;
export type SessionRecord = typeof sessions.$inferSelect;
export type StatutRecord = typeof statuts.$inferSelect;
export type CategorieRecord = typeof categories.$inferSelect;
export type EvaluationRecord = typeof evaluations.$inferSelect;
export type TypeCandidatureRecord = typeof TypesCandidatures.$inferSelect;
export type UniversiteRecord = typeof universites.$inferSelect;
export type NiveauRecord = typeof niveaux.$inferSelect;
export type SessionStatusRecord = typeof sessionStatuses.$inferSelect;
export type RefusalReasonRecord = typeof refusalReasons.$inferSelect;
export type BilanRecommandationRecord = typeof bilanRecommandations.$inferSelect;

export type CandidatureWithRelations = CandidatureRecord & {
    candidat: CandidatRecord | CandidatWithRelations;
    session: SessionRecord;
    evaluateur: UserRecord | null;
    statut: StatutRecord;
    categorie: CategorieRecord | null;
    evaluation: EvaluationRecord | null;
    refusalReason: RefusalReasonRecord | null;
    type: TypeCandidatureRecord;
};

export type CandidatWithRelations = CandidatRecord & {
    diplome_universite?: UniversiteRecord | null;
    diplome_niveau?: NiveauRecord | null;
    annee_universite?: UniversiteRecord | null;
    annee_niveau?: NiveauRecord | null;
    bilan_recommandation?: BilanRecommandationRecord | null;
};
