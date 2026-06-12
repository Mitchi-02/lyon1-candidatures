import { db } from "@/lib/config/db";
import { candidatures, candidats, sessions, statuts } from "@/models";
import {
    eq,
    and,
    desc,
    sql,
    isNull,
    isNotNull,
    or,
    ilike,
    inArray,
} from "drizzle-orm";

export interface CandidatureFilters {
    search?: string;
    session_id?: number;
    evaluateur_id?: number;
    statut_id?: number;
    categorie_id?: number;
    evaluation_id?: number;
    type_id?: number;
    categorized?: boolean; // Filter to get only candidatures with categorie_id not null
    formation_id?: number; // Filter candidatures by session's formation_id (for responsable scope)
    page?: number;
    page_size?: number;
}

export interface CreateCandidatureData {
    candidat_id: number;
    session_id: number;
    evaluateur_id?: number | null;
    statut_id: number;
    categorie_id?: number | null;
    evaluation_id?: number | null;
    bordereau: string;
    pdf_path?: string | null;
    id_externe?: string | null;
    type_id: number;
}

export interface UpdateCandidatureData {
    evaluateur_id?: number | null;
    statut_id?: number;
    categorie_id?: number | null;
    evaluation_id?: number | null;
    refusal_reason_id?: number | null;
    pdf_path?: string | null;
    treated_at?: Date | null;
}

/**
 * Repository for candidatures - DB operations only
 */
export class CandidatureRepository {
    /**
     * Get session IDs for a formation (helper method)
     */
    private async getSessionIdsByFormation(
        formationId: number,
    ): Promise<number[]> {
        const formationSessions = await db
            .select({ id: sessions.id })
            .from(sessions)
            .where(
                and(
                    eq(sessions.formation_id, formationId),
                    isNull(sessions.deleted_at),
                ),
            );
        return formationSessions.map((s) => s.id);
    }

    /**
     * Find all candidatures with optional filters
     */
    async findAll(filters: CandidatureFilters = {}) {
        const conditions = [];

        // Only return non-deleted candidatures
        conditions.push(isNull(candidatures.deleted_at));

        // Filter by formation_id (through sessions)
        if (filters.formation_id) {
            const sessionIds = await this.getSessionIdsByFormation(
                filters.formation_id,
            );
            if (sessionIds.length === 0) {
                return [];
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        if (filters.session_id) {
            conditions.push(eq(candidatures.session_id, filters.session_id));
        }
        if (filters.evaluateur_id) {
            conditions.push(
                eq(candidatures.evaluateur_id, filters.evaluateur_id),
            );
        }
        if (filters.statut_id) {
            conditions.push(eq(candidatures.statut_id, filters.statut_id));
        }

        if (filters.categorie_id === 0) {
            conditions.push(isNull(candidatures.categorie_id));
        } else if (filters.categorie_id) {
            conditions.push(
                eq(candidatures.categorie_id, filters.categorie_id),
            );
        }
        if (filters.evaluation_id) {
            conditions.push(
                eq(candidatures.evaluation_id, filters.evaluation_id),
            );
        }
        if (filters.type_id) {
            conditions.push(eq(candidatures.type_id, filters.type_id));
        }

        // Filter to get only categorized candidatures (categorie_id not null)
        if (filters.categorized) {
            conditions.push(isNotNull(candidatures.categorie_id));
        }

        // Search by candidat name, email, or INE
        if (filters.search) {
            const searchPattern = `%${filters.search}%`;
            // Get candidat IDs that match the search
            const matchingCandidats = await db
                .select({ id: candidats.id })
                .from(candidats)
                .where(
                    or(
                        ilike(candidats.nom, searchPattern),
                        ilike(candidats.prenom, searchPattern),
                        ilike(candidats.email, searchPattern),
                        ilike(candidats.ine, searchPattern),
                    ),
                );

            const candidatIds = matchingCandidats.map((c) => c.id);
            if (candidatIds.length === 0) {
                return []; // No matching candidats
            }
            conditions.push(
                sql`${candidatures.candidat_id} IN (${sql.join(candidatIds, sql`, `)})`,
            );
        }

        // Add pagination if provided
        if (filters.page && filters.page_size) {
            return db.query.candidatures.findMany({
                where: and(...conditions),
                with: {
                    candidat: true,
                    session: true,
                    evaluateur: true,
                    statut: true,
                    categorie: true,
                    evaluation: true,
                    type: true,
                    refusalReason: true,
                },
                orderBy: [desc(candidatures.created_at)],
                limit: filters.page_size,
                offset: (filters.page - 1) * filters.page_size,
            });
        }

        return db.query.candidatures.findMany({
            where: and(...conditions),
            with: {
                candidat: true,
                session: true,
                evaluateur: true,
                statut: true,
                categorie: true,
                evaluation: true,
                type: true,
                refusalReason: true,
            },
            orderBy: [desc(candidatures.created_at)],
        });
    }

    /**
     * Count candidatures with filters
     */
    async count(filters: CandidatureFilters = {}) {
        const conditions = [];

        // Only return non-deleted candidatures
        conditions.push(isNull(candidatures.deleted_at));

        // Filter by formation_id (through sessions)
        if (filters.formation_id) {
            const sessionIds = await this.getSessionIdsByFormation(
                filters.formation_id,
            );
            if (sessionIds.length === 0) {
                return 0;
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        if (filters.session_id) {
            conditions.push(eq(candidatures.session_id, filters.session_id));
        }
        if (filters.evaluateur_id) {
            conditions.push(
                eq(candidatures.evaluateur_id, filters.evaluateur_id),
            );
        }
        if (filters.statut_id) {
            conditions.push(eq(candidatures.statut_id, filters.statut_id));
        }
        if (filters.categorie_id === 0) {
            conditions.push(isNull(candidatures.categorie_id));
        } else if (filters.categorie_id) {
            conditions.push(
                eq(candidatures.categorie_id, filters.categorie_id),
            );
        }
        if (filters.evaluation_id) {
            conditions.push(
                eq(candidatures.evaluation_id, filters.evaluation_id),
            );
        }
        if (filters.type_id) {
            conditions.push(eq(candidatures.type_id, filters.type_id));
        }

        // Filter to get only categorized candidatures (categorie_id not null)
        if (filters.categorized) {
            conditions.push(isNotNull(candidatures.categorie_id));
        }

        // Search by candidat name, email, or INE
        if (filters.search) {
            const searchPattern = `%${filters.search}%`;
            // Get candidat IDs that match the search
            const matchingCandidats = await db
                .select({ id: candidats.id })
                .from(candidats)
                .where(
                    or(
                        ilike(candidats.nom, searchPattern),
                        ilike(candidats.prenom, searchPattern),
                        ilike(candidats.email, searchPattern),
                        ilike(candidats.ine, searchPattern),
                    ),
                );

            const candidatIds = matchingCandidats.map((c) => c.id);
            if (candidatIds.length === 0) {
                return 0; // No matching candidats
            }
            conditions.push(
                sql`${candidatures.candidat_id} IN (${sql.join(candidatIds, sql`, `)})`,
            );
        }

        const result = await db
            .select({ count: sql<number>`count(*)` })
            .from(candidatures)
            .where(and(...conditions));

        return Number(result[0]?.count || 0);
    }

    /**
     * Count candidatures by evaluation with filters
     */
    async countByEvaluation(filters: CandidatureFilters = {}) {
        const conditions = [];

        // Only return non-deleted candidatures
        conditions.push(isNull(candidatures.deleted_at));

        // Filter by formation_id (through sessions)
        if (filters.formation_id) {
            const sessionIds = await this.getSessionIdsByFormation(
                filters.formation_id,
            );
            if (sessionIds.length === 0) {
                return {};
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        if (filters.session_id) {
            conditions.push(eq(candidatures.session_id, filters.session_id));
        }
        if (filters.evaluateur_id) {
            conditions.push(
                eq(candidatures.evaluateur_id, filters.evaluateur_id),
            );
        }
        if (filters.statut_id) {
            conditions.push(eq(candidatures.statut_id, filters.statut_id));
        }
        if (filters.categorie_id === 0) {
            conditions.push(isNull(candidatures.categorie_id));
        } else if (filters.categorie_id) {
            conditions.push(
                eq(candidatures.categorie_id, filters.categorie_id),
            );
        }
        if (filters.type_id) {
            conditions.push(eq(candidatures.type_id, filters.type_id));
        }

        // Filter to get only categorized candidatures (categorie_id not null)
        if (filters.categorized) {
            conditions.push(isNotNull(candidatures.categorie_id));
        }

        // Search by candidat name, email, or INE
        if (filters.search) {
            const searchPattern = `%${filters.search}%`;
            // Get candidat IDs that match the search
            const matchingCandidats = await db
                .select({ id: candidats.id })
                .from(candidats)
                .where(
                    or(
                        ilike(candidats.nom, searchPattern),
                        ilike(candidats.prenom, searchPattern),
                        ilike(candidats.email, searchPattern),
                        ilike(candidats.ine, searchPattern),
                    ),
                );

            const candidatIds = matchingCandidats.map((c) => c.id);
            if (candidatIds.length === 0) {
                return {}; // No matching candidats
            }
            conditions.push(
                sql`${candidatures.candidat_id} IN (${sql.join(candidatIds, sql`, `)})`,
            );
        }

        const result = await db
            .select({
                evaluation_id: candidatures.evaluation_id,
                count: sql<number>`count(*)`,
            })
            .from(candidatures)
            .where(and(...conditions))
            .groupBy(candidatures.evaluation_id);

        return result.reduce(
            (acc, row) => {
                const key =
                    row.evaluation_id === null
                        ? "pending"
                        : String(row.evaluation_id);
                acc[key] = Number(row.count);
                return acc;
            },
            {} as Record<string, number>,
        );
    }

    /**
     * Count candidatures by statut name with filters
     */
    async countByStatut(filters: CandidatureFilters = {}) {
        const conditions = [];

        // Only return non-deleted candidatures
        conditions.push(isNull(candidatures.deleted_at));

        // Filter by formation_id (through sessions)
        if (filters.formation_id) {
            const sessionIds = await this.getSessionIdsByFormation(
                filters.formation_id,
            );
            if (sessionIds.length === 0) {
                return {};
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        if (filters.session_id) {
            conditions.push(eq(candidatures.session_id, filters.session_id));
        }
        if (filters.evaluateur_id) {
            conditions.push(
                eq(candidatures.evaluateur_id, filters.evaluateur_id),
            );
        }
        if (filters.statut_id) {
            conditions.push(eq(candidatures.statut_id, filters.statut_id));
        }
        if (filters.categorie_id === 0) {
            conditions.push(isNull(candidatures.categorie_id));
        } else if (filters.categorie_id) {
            conditions.push(
                eq(candidatures.categorie_id, filters.categorie_id),
            );
        }
        if (filters.type_id) {
            conditions.push(eq(candidatures.type_id, filters.type_id));
        }

        // Filter to get only categorized candidatures (categorie_id not null)
        if (filters.categorized) {
            conditions.push(isNotNull(candidatures.categorie_id));
        }

        // Search by candidat name, email, or INE
        if (filters.search) {
            const searchPattern = `%${filters.search}%`;
            // Get candidat IDs that match the search
            const matchingCandidats = await db
                .select({ id: candidats.id })
                .from(candidats)
                .where(
                    or(
                        ilike(candidats.nom, searchPattern),
                        ilike(candidats.prenom, searchPattern),
                        ilike(candidats.email, searchPattern),
                        ilike(candidats.ine, searchPattern),
                    ),
                );

            const candidatIds = matchingCandidats.map((c) => c.id);
            if (candidatIds.length === 0) {
                return {};
            }
            conditions.push(
                sql`${candidatures.candidat_id} IN (${sql.join(candidatIds, sql`, `)})`,
            );
        }

        const result = await db
            .select({ statut_nom: statuts.nom, count: sql<number>`count(*)` })
            .from(candidatures)
            .leftJoin(statuts, eq(candidatures.statut_id, statuts.id))
            .where(and(...conditions))
            .groupBy(statuts.nom);

        return result.reduce(
            (acc, row) => {
                acc[row.statut_nom || "Inconnu"] = Number(row.count);
                return acc;
            },
            {} as Record<string, number>,
        );
    }

    /**
     * Count candidatures with statut.nom = 'en_attente' (pending) for given filters.
     * NOTE: This intentionally ignores the `search` filter for performance/consistency.
     */
    async countEnAttente(filters: CandidatureFilters = {}) {
        const conditions = [];

        // Only return non-deleted candidatures
        conditions.push(isNull(candidatures.deleted_at));

        // Filter by formation_id (through sessions)
        if (filters.formation_id) {
            const sessionIds = await this.getSessionIdsByFormation(
                filters.formation_id,
            );
            if (sessionIds.length === 0) {
                return 0;
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        if (filters.session_id) {
            conditions.push(eq(candidatures.session_id, filters.session_id));
        }
        if (filters.evaluateur_id) {
            conditions.push(
                eq(candidatures.evaluateur_id, filters.evaluateur_id),
            );
        }

        // Note: deliberately ignore filters.search here

        const result = await db
            .select({ count: sql<number>`count(*)` })
            .from(candidatures)
            .leftJoin(statuts, eq(candidatures.statut_id, statuts.id))
            .where(and(...conditions, eq(statuts.nom, "en_attente")));

        return Number(result[0]?.count || 0);
    }

    /**
     * Return statut id by statut.nom, or null if not found
     */
    async getStatutIdByName(nom: string): Promise<number | null> {
        const result = await db
            .select({ id: statuts.id })
            .from(statuts)
            .where(eq(statuts.nom, nom))
            .limit(1);

        return result[0]?.id ?? null;
    }

    /**
     * Return statut name by id, or null if not found
     */
    async getStatutNameById(id: number): Promise<string | null> {
        const result = await db
            .select({ nom: statuts.nom })
            .from(statuts)
            .where(eq(statuts.id, id))
            .limit(1);

        return result[0]?.nom ?? null;
    }

    /**
     * Find a candidature by ID with all relations
     */
    async findById(id: number, formationId?: number) {
        const conditions = [
            eq(candidatures.id, id),
            isNull(candidatures.deleted_at),
        ];

        // Filter by formation_id (through sessions)
        if (formationId) {
            const sessionIds = await this.getSessionIdsByFormation(formationId);
            if (sessionIds.length === 0) {
                return null;
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        return db.query.candidatures.findFirst({
            where: and(...conditions),
            with: {
                candidat: {
                    with: {
                        diplome_universite: true,
                        diplome_niveau: true,
                        annee_universite: true,
                        annee_niveau: true,
                        bilan_recommandation: true,
                    },
                },
                session: true,
                evaluateur: true,
                statut: true,
                categorie: true,
                evaluation: true,
                type: true,
                refusalReason: true,
            },
        });
    }

    /**
     * Create a new candidature (optionally validating session belongs to formation)
     */
    async create(data: CreateCandidatureData, formationId?: number) {
        // Validate session belongs to formation if formationId provided
        if (formationId) {
            const sessionIds = await this.getSessionIdsByFormation(formationId);
            if (!sessionIds.includes(data.session_id)) {
                return null; // Session doesn't belong to this formation
            }
        }

        const [created] = await db
            .insert(candidatures)
            .values({
                candidat_id: data.candidat_id,
                session_id: data.session_id,
                evaluateur_id: data.evaluateur_id,
                statut_id: data.statut_id,
                categorie_id: data.categorie_id,
                evaluation_id: data.evaluation_id,
                bordereau: data.bordereau,
                pdf_path: data.pdf_path,
                id_externe: data.id_externe,
                type_id: data.type_id,
            })
            .returning();

        return this.findById(created.id);
    }

    /**
     * Update a candidature
     */
    async update(id: number, data: UpdateCandidatureData) {
        await db
            .update(candidatures)
            .set({
                ...data,
                updated_at: new Date(),
            })
            .where(eq(candidatures.id, id));

        return this.findById(id);
    }

    /**
     * Soft delete a candidature
     */
    async delete(id: number) {
        await db
            .update(candidatures)
            .set({
                deleted_at: new Date(),
                updated_at: new Date(),
            })
            .where(eq(candidatures.id, id));
    }

    /**
     * Get candidature IDs for a session, optionally only unassigned ones
     */
    async getSessionCandidatureIds(
        sessionId: number,
        onlyUnassigned?: boolean,
    ): Promise<number[]> {
        const conditions = [
            eq(candidatures.session_id, sessionId),
            isNull(candidatures.deleted_at),
        ];

        if (onlyUnassigned) {
            conditions.push(isNull(candidatures.evaluateur_id));
        }

        const result = await db
            .select({ id: candidatures.id })
            .from(candidatures)
            .where(and(...conditions))
            .orderBy(candidatures.id);

        return result.map((r) => r.id);
    }

    /**
     * Bulk assign evaluators to candidatures
     */
    async bulkAssignEvaluateurs(
        assignments: { candidature_id: number; evaluateur_id: number }[],
    ): Promise<number> {
        let updated = 0;
        for (const { candidature_id, evaluateur_id } of assignments) {
            await db
                .update(candidatures)
                .set({
                    evaluateur_id,
                    updated_at: new Date(),
                })
                .where(eq(candidatures.id, candidature_id));
            updated++;
        }
        return updated;
    }

    /**
     * Check if candidature exists
     */
    async exists(id: number, formationId?: number): Promise<boolean> {
        const conditions = [
            eq(candidatures.id, id),
            isNull(candidatures.deleted_at),
        ];

        // Filter by formation_id (through sessions)
        if (formationId) {
            const sessionIds = await this.getSessionIdsByFormation(formationId);
            if (sessionIds.length === 0) {
                return false;
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        const result = await db
            .select({ id: candidatures.id })
            .from(candidatures)
            .where(and(...conditions))
            .limit(1);
        return result.length > 0;
    }

    /**
     * Get candidatures by candidat (history), optionally filtered by formation
     */
    async findByCandidatId(candidatId: number, formationId?: number) {
        const conditions = [
            eq(candidatures.candidat_id, candidatId),
            isNull(candidatures.deleted_at),
        ];

        // Filter by formation_id (through sessions)
        if (formationId) {
            const sessionIds = await this.getSessionIdsByFormation(formationId);
            if (sessionIds.length === 0) {
                return [];
            }
            conditions.push(inArray(candidatures.session_id, sessionIds));
        }

        return db.query.candidatures.findMany({
            where: and(...conditions),
            with: {
                candidat: true,
                session: true,
                evaluateur: true,
                statut: true,
                categorie: true,
                evaluation: true,
                type: true,
                refusalReason: true,
            },
            orderBy: [desc(candidatures.created_at)],
        });
    }
}
