import { db } from "@/lib/config/db";
import {
    candidatures,
    candidats,
    sessions,
    users,
    statuts,
    categories,
    evaluations,
    universites,
    niveaux,
    refusalReasons,
    TypesCandidatures,
    sessionEvaluateurs,
} from "@/models";
import { eq, and, isNull, isNotNull, sql, desc, count, inArray, gte, lte, SQL } from "drizzle-orm";

/**
 * StatsRepository - Database queries only for statistics
 * No business logic, no response mapping
 */

export interface StatsFilters {
    session_id?: number;
    type_id?: number;
    date_debut?: string; // ISO date string
    date_fin?: string; // ISO date string
}

/**
 * Get filtered session IDs based on filters
 */
async function getFilteredSessionIds(responsableId: number, filters: StatsFilters): Promise<number[]> {
    const conditions: SQL<unknown>[] = [
        eq(sessions.responsable_id, responsableId),
        isNull(sessions.deleted_at),
    ];

    if (filters.session_id) {
        conditions.push(eq(sessions.id, filters.session_id));
    }

    if (filters.type_id) {
        conditions.push(eq(sessions.type_id, filters.type_id));
    }

    if (filters.date_debut) {
        conditions.push(gte(sessions.date_debut, filters.date_debut));
    }

    if (filters.date_fin) {
        conditions.push(lte(sessions.date_fin, filters.date_fin));
    }

    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(and(...conditions));

    return sessionIds.map((s) => s.id);
}

/**
 * Get candidature conditions with date filters
 */
function getCandidatureDateConditions(filters: StatsFilters): SQL<unknown>[] {
    const conditions: SQL<unknown>[] = [];

    if (filters.date_debut) {
        conditions.push(gte(candidatures.created_at, new Date(filters.date_debut)));
    }

    if (filters.date_fin) {
        conditions.push(lte(candidatures.created_at, new Date(filters.date_fin)));
    }

    return conditions;
}

/**
 * Get all dashboard stats for responsable in one call
 */
export async function getResponsableDashboardStats(responsableId: number, filters: StatsFilters = {}) {
    const sessionIds = await getFilteredSessionIds(responsableId, filters);

    if (sessionIds.length === 0) {
        return {
            counts: {
                total: 0,
                evaluated: 0,
                categorized: 0,
                pending: 0,
                accepted: 0,
                rejected: 0,
            },
            rejection_analysis: [],
            categorization_distribution: [],
            sessions: [],
            recent_activity: [],
        };
    }

    const dateConditions = getCandidatureDateConditions(filters);

    // Get counts
    const counts = await getCandidatureCounts(sessionIds, dateConditions);

    // Get rejection analysis
    const rejection_analysis = await getRejectionAnalysisForSessions(sessionIds, dateConditions);

    // Get categorization distribution
    const categorization_distribution = await getCategorizationDistributionForSessions(sessionIds, dateConditions);

    // Get sessions with progress
    const sessionsData = await getSessionsWithProgress(responsableId, filters);

    // Get recent activity
    const recent_activity = await getRecentActivityForSessions(sessionIds, dateConditions, 5);

    return {
        counts,
        rejection_analysis,
        categorization_distribution,
        sessions: sessionsData,
        recent_activity,
    };
}

/**
 * Get candidature counts for given session IDs
 */
async function getCandidatureCounts(sessionIds: number[], dateConditions: SQL<unknown>[] = []) {
    const baseConditions = [
        inArray(candidatures.session_id, sessionIds),
        isNull(candidatures.deleted_at),
        ...dateConditions,
    ];

    // Total candidatures
    const [totalResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...baseConditions));

    // Evaluated (has evaluation_id)
    const [evaluatedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...baseConditions, isNotNull(candidatures.evaluation_id)));

    // Categorized (has categorie_id but NOT evaluation_id — categorized only, not yet evaluated)
    const [categorizedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...baseConditions, isNotNull(candidatures.categorie_id), isNull(candidatures.evaluation_id)));

    // Pending (no categorie_id and no evaluation_id — not yet touched)
    const [pendingResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...baseConditions, isNull(candidatures.evaluation_id), isNull(candidatures.categorie_id)));

    // Accepted (evaluation.nom = 'Accepté')
    const acceptedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Accepté"),
    });
    const [acceptedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                ...baseConditions,
                acceptedEval ? eq(candidatures.evaluation_id, acceptedEval.id) : sql`false`,
            ),
        );

    // Rejected (evaluation.nom = 'Refusé')
    const rejectedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Refusé"),
    });
    const [rejectedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                ...baseConditions,
                rejectedEval ? eq(candidatures.evaluation_id, rejectedEval.id) : sql`false`,
            ),
        );

    return {
        total: totalResult?.count ?? 0,
        evaluated: evaluatedResult?.count ?? 0,
        categorized: categorizedResult?.count ?? 0,
        pending: pendingResult?.count ?? 0,
        accepted: acceptedResult?.count ?? 0,
        rejected: rejectedResult?.count ?? 0,
    };
}

/**
 * Get rejection analysis for given session IDs
 */
async function getRejectionAnalysisForSessions(sessionIds: number[], dateConditions: SQL<unknown>[] = []) {
    return db
        .select({
            refusal_reason_id: candidatures.refusal_reason_id,
            refusal_reason_nom: refusalReasons.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(refusalReasons, eq(candidatures.refusal_reason_id, refusalReasons.id))
        .where(
            and(
                inArray(candidatures.session_id, sessionIds),
                isNotNull(candidatures.refusal_reason_id),
                isNull(candidatures.deleted_at),
                ...dateConditions,
            ),
        )
        .groupBy(candidatures.refusal_reason_id, refusalReasons.nom)
        .orderBy(desc(sql`count(*)`));
}

/**
 * Get categorization distribution for given session IDs
 */
async function getCategorizationDistributionForSessions(sessionIds: number[], dateConditions: SQL<unknown>[] = []) {
    return db
        .select({
            categorie_id: candidatures.categorie_id,
            categorie_nom: categories.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(categories, eq(candidatures.categorie_id, categories.id))
        .where(
            and(
                inArray(candidatures.session_id, sessionIds),
                isNotNull(candidatures.categorie_id),
                isNull(candidatures.deleted_at),
                ...dateConditions,
            ),
        )
        .groupBy(candidatures.categorie_id, categories.nom)
        .orderBy(categories.nom);
}

/**
 * Get sessions with progress for responsable
 */
async function getSessionsWithProgress(responsableId: number, filters: StatsFilters = {}) {
    const conditions: SQL<unknown>[] = [
        eq(sessions.responsable_id, responsableId),
        isNull(sessions.deleted_at),
    ];

    if (filters.session_id) {
        conditions.push(eq(sessions.id, filters.session_id));
    }

    if (filters.type_id) {
        conditions.push(eq(sessions.type_id, filters.type_id));
    }

    if (filters.date_debut) {
        conditions.push(gte(sessions.date_debut, filters.date_debut));
    }

    if (filters.date_fin) {
        conditions.push(lte(sessions.date_fin, filters.date_fin));
    }

    const sessionsData = await db.query.sessions.findMany({
        where: and(...conditions),
        with: {
            type: true,
            status: true,
            formation: true,
        },
        orderBy: [desc(sessions.date_fin)],
    });

    const result = [];
    for (const session of sessionsData) {
        const sessionBaseConditions = [
            eq(candidatures.session_id, session.id),
            isNull(candidatures.deleted_at),
        ];

        const [totalResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...sessionBaseConditions));

        const [treatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...sessionBaseConditions,
                    sql`(${candidatures.categorie_id} IS NOT NULL OR ${candidatures.evaluation_id} IS NOT NULL)`,
                ),
            );

        const [evaluatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...sessionBaseConditions,
                    isNotNull(candidatures.evaluation_id),
                ),
            );

        result.push({
            session,
            total: totalResult?.count ?? 0,
            treated: treatedResult?.count ?? 0,
            evaluated: evaluatedResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get recent activity for given session IDs
 */
async function getRecentActivityForSessions(sessionIds: number[], dateConditions: SQL<unknown>[] = [], limit: number = 10) {
    return db.query.candidatures.findMany({
        where: and(
            inArray(candidatures.session_id, sessionIds),
            isNull(candidatures.deleted_at),
            ...dateConditions,
        ),
        with: {
            candidat: true,
            session: true,
            evaluateur: true,
            statut: true,
            categorie: true,
            evaluation: true,
        },
        orderBy: [desc(candidatures.updated_at)],
        limit,
    });
}

// ==================== CONSOLIDATED RESPONSABLE DETAILED STATS ====================

/**
 * Get detailed stats for responsable (statistiques page) in one call
 */
export async function getResponsableDetailedStats(responsableId: number, filters: StatsFilters = {}) {
    const sessionIds = await getFilteredSessionIds(responsableId, filters);

    if (sessionIds.length === 0) {
        return {
            session_comparison: [],
            evaluators_workload: [],
            university_stats: [],
            geographic_distribution: [],
            diploma_levels: [],
        };
    }

    const dateConditions = getCandidatureDateConditions(filters);

    // Get session comparison by type
    const session_comparison = await getSessionTypeComparisonFiltered(responsableId, filters);

    // Get evaluators workload
    const evaluators_workload = await getEvaluatorsWorkloadFiltered(sessionIds, dateConditions);

    // Get university stats
    const university_stats = await getUniversityStatsFiltered(sessionIds, dateConditions);

    // Get geographic distribution
    const geographic_distribution = await getGeographicDistributionFiltered(sessionIds, dateConditions);

    // Get diploma level distribution
    const diploma_levels = await getDiplomaLevelDistributionFiltered(sessionIds, dateConditions);

    return {
        session_comparison,
        evaluators_workload,
        university_stats,
        geographic_distribution,
        diploma_levels,
    };
}

/**
 * Compare sessions by type (EEF vs eCandidat) with filters
 */
async function getSessionTypeComparisonFiltered(responsableId: number, filters: StatsFilters = {}) {
    const conditions: SQL<unknown>[] = [
        eq(sessions.responsable_id, responsableId),
        isNull(sessions.deleted_at),
    ];

    if (filters.session_id) {
        conditions.push(eq(sessions.id, filters.session_id));
    }

    if (filters.type_id) {
        conditions.push(eq(sessions.type_id, filters.type_id));
    }

    if (filters.date_debut) {
        conditions.push(gte(sessions.date_debut, filters.date_debut));
    }

    if (filters.date_fin) {
        conditions.push(lte(sessions.date_fin, filters.date_fin));
    }

    const sessionsList = await db
        .select({ id: sessions.id, type_id: sessions.type_id })
        .from(sessions)
        .where(and(...conditions));

    if (sessionsList.length === 0) {
        return [];
    }

    // Group sessions by type
    const typeGroups = new Map<number, number[]>();
    for (const s of sessionsList) {
        const arr = typeGroups.get(s.type_id) || [];
        arr.push(s.id);
        typeGroups.set(s.type_id, arr);
    }

    const dateConditions = getCandidatureDateConditions(filters);
    const result = [];

    for (const [typeId, ids] of typeGroups) {
        const type = await db.query.TypesCandidatures.findFirst({
            where: eq(TypesCandidatures.id, typeId),
        });

        const baseConditions = [
            inArray(candidatures.session_id, ids),
            isNull(candidatures.deleted_at),
            ...dateConditions,
        ];

        const [totalResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...baseConditions));

        const [evaluatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...baseConditions, isNotNull(candidatures.evaluation_id)));

        const [categorizedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...baseConditions, isNotNull(candidatures.categorie_id), isNull(candidatures.evaluation_id)));

        // Accepted
        const acceptedEval = await db.query.evaluations.findFirst({
            where: eq(evaluations.nom, "Accepté"),
        });
        const [acceptedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...baseConditions,
                    acceptedEval ? eq(candidatures.evaluation_id, acceptedEval.id) : sql`false`,
                ),
            );

        // Rejected
        const rejectedEval = await db.query.evaluations.findFirst({
            where: eq(evaluations.nom, "Refusé"),
        });
        const [rejectedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...baseConditions,
                    rejectedEval ? eq(candidatures.evaluation_id, rejectedEval.id) : sql`false`,
                ),
            );

        // Pending (no categorie_id and no evaluation_id — not yet touched)
        const [pendingResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...baseConditions, isNull(candidatures.evaluation_id), isNull(candidatures.categorie_id)));

        result.push({
            type_id: typeId,
            type_nom: type?.nom ?? "Inconnu",
            total: totalResult?.count ?? 0,
            evaluated: evaluatedResult?.count ?? 0,
            categorized: categorizedResult?.count ?? 0,
            accepted: acceptedResult?.count ?? 0,
            rejected: rejectedResult?.count ?? 0,
            pending: pendingResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get evaluators workload with filters
 */
async function getEvaluatorsWorkloadFiltered(sessionIds: number[], dateConditions: SQL<unknown>[] = []) {
    // Get all evaluateurs assigned to these sessions
    const evaluateurIds = await db
        .selectDistinct({ id: sessionEvaluateurs.utilisateur_id })
        .from(sessionEvaluateurs)
        .where(inArray(sessionEvaluateurs.session_id, sessionIds));

    const result = [];

    for (const { id: evaluateurId } of evaluateurIds) {
        const evaluateur = await db.query.users.findFirst({
            where: eq(users.id, evaluateurId),
        });

        if (!evaluateur) continue;

        const baseConditions = [
            inArray(candidatures.session_id, sessionIds),
            eq(candidatures.evaluateur_id, evaluateurId),
            isNull(candidatures.deleted_at),
            ...dateConditions,
        ];

        // Assigned
        const [assignedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...baseConditions));

        // Treated (has evaluation_id or categorie_id)
        const [treatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...baseConditions,
                    sql`(${candidatures.evaluation_id} IS NOT NULL OR ${candidatures.categorie_id} IS NOT NULL)`,
                ),
            );

        // Pending (assigned but no evaluation_id and no categorie_id)
        const [pendingResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...baseConditions,
                    isNull(candidatures.evaluation_id),
                    isNull(candidatures.categorie_id),
                ),
            );

        result.push({
            evaluateur_id: evaluateurId,
            evaluateur_nom: evaluateur.nom,
            evaluateur_prenom: evaluateur.prenom,
            assigned: assignedResult?.count ?? 0,
            treated: treatedResult?.count ?? 0,
            pending: pendingResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get university stats with filters
 */
async function getUniversityStatsFiltered(sessionIds: number[], dateConditions: SQL<unknown>[] = [], currentYear: number = new Date().getFullYear()) {
    // Get all candidats with their universities for these sessions
    const candidaturesList = await db
        .select({
            candidat_id: candidatures.candidat_id,
            annee_universite_id: candidats.annee_universite_id,
            evaluation_id: candidatures.evaluation_id,
            created_at: candidatures.created_at,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .where(
            and(
                inArray(candidatures.session_id, sessionIds),
                isNull(candidatures.deleted_at),
                ...dateConditions,
            ),
        );

    // Group by university
    const uniStats = new Map<number, {
        current_year: number;
        previous_years: number;
        recruited: number;
    }>();

    const acceptedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Accepté"),
    });

    for (const c of candidaturesList) {
        if (!c.annee_universite_id) continue;

        const stats = uniStats.get(c.annee_universite_id) || {
            current_year: 0,
            previous_years: 0,
            recruited: 0,
        };

        const year = c.created_at ? new Date(c.created_at).getFullYear() : currentYear;
        if (year === currentYear) {
            stats.current_year++;
        } else {
            stats.previous_years++;
        }

        if (acceptedEval && c.evaluation_id === acceptedEval.id) {
            stats.recruited++;
        }

        uniStats.set(c.annee_universite_id, stats);
    }

    // Fetch university details
    const result = [];
    for (const [uniId, stats] of uniStats) {
        const uni = await db.query.universites.findFirst({
            where: eq(universites.id, uniId),
        });

        if (uni) {
            const total = stats.current_year + stats.previous_years;
            result.push({
                universite_id: uniId,
                universite_nom: uni.nom,
                pays: uni.pays,
                candidatures_current_year: stats.current_year,
                candidatures_previous_years: stats.previous_years,
                recruited: stats.recruited,
                success_rate: total > 0 ? ((stats.recruited / total) * 100).toFixed(2) : "0.00",
            });
        }
    }

    return result.sort((a, b) =>
        (b.candidatures_current_year + b.candidatures_previous_years) -
        (a.candidatures_current_year + a.candidatures_previous_years)
    );
}

/**
 * Get geographic distribution with filters
 */
async function getGeographicDistributionFiltered(sessionIds: number[], dateConditions: SQL<unknown>[] = []) {
    return db
        .select({
            pays: universites.pays,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(universites, eq(candidats.annee_universite_id, universites.id))
        .where(
            and(
                inArray(candidatures.session_id, sessionIds),
                isNull(candidatures.deleted_at),
                ...dateConditions,
            ),
        )
        .groupBy(universites.pays)
        .orderBy(desc(sql`count(*)`));
}

/**
 * Get diploma level distribution with filters
 */
async function getDiplomaLevelDistributionFiltered(sessionIds: number[], dateConditions: SQL<unknown>[] = []) {
    return db
        .select({
            niveau_id: candidats.diplome_niveau_id,
            niveau_nom: niveaux.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(niveaux, eq(candidats.diplome_niveau_id, niveaux.id))
        .where(
            and(
                inArray(candidatures.session_id, sessionIds),
                isNull(candidatures.deleted_at),
                ...dateConditions,
            ),
        )
        .groupBy(candidats.diplome_niveau_id, niveaux.nom)
        .orderBy(niveaux.nom);
}

// ==================== CONSOLIDATED EVALUATEUR DASHBOARD ====================

/**
 * Get evaluateur personal stats with filters - consolidated for dashboard
 */
export async function getEvaluateurDashboardStats(evaluateurId: number, filters: StatsFilters = {}) {
    // Get non-deleted session IDs to exclude candidatures from deleted sessions
    const sessionConditions: SQL<unknown>[] = [isNull(sessions.deleted_at)];

    if (filters.session_id) {
        sessionConditions.push(eq(sessions.id, filters.session_id));
    }

    if (filters.type_id) {
        sessionConditions.push(eq(sessions.type_id, filters.type_id));
    }

    if (filters.date_debut) {
        sessionConditions.push(gte(sessions.date_debut, filters.date_debut));
    }

    if (filters.date_fin) {
        sessionConditions.push(lte(sessions.date_fin, filters.date_fin));
    }

    const validSessions = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(and(...sessionConditions));

    const validSessionIds = validSessions.map((s) => s.id);

    if (validSessionIds.length === 0) {
        return {
            counts: { assigned: 0, categorized: 0, evaluated: 0, pending: 0, accepted: 0, rejected: 0 },
            rejection_analysis: [],
            categorization_distribution: [],
            sessions: [],
            recent_activity: [],
        };
    }

    // Build conditions for filtering
    const baseConditions: SQL<unknown>[] = [
        eq(candidatures.evaluateur_id, evaluateurId),
        isNull(candidatures.deleted_at),
        inArray(candidatures.session_id, validSessionIds),
    ];

    // Add date conditions
    const dateConditions = getCandidatureDateConditions(filters);
    const allConditions = [...baseConditions, ...dateConditions];

    // Get counts
    const counts = await getEvaluateurCounts(allConditions);

    // Get rejection analysis
    const rejection_analysis = await getEvaluateurRejectionAnalysisFiltered(allConditions);

    // Get categorization distribution
    const categorization_distribution = await getEvaluateurCategorizationFiltered(allConditions);

    // Get sessions assigned to this evaluateur
    const sessionsData = await getEvaluateurSessions(evaluateurId, filters);

    // Get recent activity
    const recent_activity = await getEvaluateurRecentActivity(allConditions, 5);

    return {
        counts,
        rejection_analysis,
        categorization_distribution,
        sessions: sessionsData,
        recent_activity,
    };
}

/**
 * Get evaluateur counts
 */
async function getEvaluateurCounts(conditions: SQL<unknown>[]) {
    // Total assigned
    const [assignedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...conditions));

    // Categorized (has categorie_id but NOT evaluation_id — categorized only, not yet evaluated)
    const [categorizedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...conditions, isNotNull(candidatures.categorie_id), isNull(candidatures.evaluation_id)));

    // Evaluated (has evaluation_id)
    const [evaluatedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(and(...conditions, isNotNull(candidatures.evaluation_id)));

    // Pending (no categorie_id and no evaluation_id — not yet touched)
    const [pendingResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                ...conditions,
                isNull(candidatures.evaluation_id),
                isNull(candidatures.categorie_id),
            ),
        );

    // Accepted
    const acceptedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Accepté"),
    });
    const [acceptedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                ...conditions,
                acceptedEval ? eq(candidatures.evaluation_id, acceptedEval.id) : sql`false`,
            ),
        );

    // Rejected
    const rejectedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Refusé"),
    });
    const [rejectedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                ...conditions,
                rejectedEval ? eq(candidatures.evaluation_id, rejectedEval.id) : sql`false`,
            ),
        );

    return {
        assigned: assignedResult?.count ?? 0,
        categorized: categorizedResult?.count ?? 0,
        evaluated: evaluatedResult?.count ?? 0,
        pending: pendingResult?.count ?? 0,
        accepted: acceptedResult?.count ?? 0,
        rejected: rejectedResult?.count ?? 0,
    };
}

/**
 * Get evaluateur rejection analysis with filters
 */
async function getEvaluateurRejectionAnalysisFiltered(conditions: SQL<unknown>[]) {
    return db
        .select({
            refusal_reason_id: candidatures.refusal_reason_id,
            refusal_reason_nom: refusalReasons.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(refusalReasons, eq(candidatures.refusal_reason_id, refusalReasons.id))
        .where(and(...conditions, isNotNull(candidatures.refusal_reason_id)))
        .groupBy(candidatures.refusal_reason_id, refusalReasons.nom)
        .orderBy(desc(sql`count(*)`));
}

/**
 * Get evaluateur categorization distribution with filters
 */
async function getEvaluateurCategorizationFiltered(conditions: SQL<unknown>[]) {
    return db
        .select({
            categorie_id: candidatures.categorie_id,
            categorie_nom: categories.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(categories, eq(candidatures.categorie_id, categories.id))
        .where(and(...conditions, isNotNull(candidatures.categorie_id)))
        .groupBy(candidatures.categorie_id, categories.nom)
        .orderBy(categories.nom);
}

/**
 * Get sessions assigned to evaluateur
 */
async function getEvaluateurSessions(evaluateurId: number, filters: StatsFilters = {}) {
    // Get sessions where this evaluateur is assigned
    const sessionEvalLinks = await db
        .select({ session_id: sessionEvaluateurs.session_id })
        .from(sessionEvaluateurs)
        .where(eq(sessionEvaluateurs.utilisateur_id, evaluateurId));

    if (sessionEvalLinks.length === 0) {
        return [];
    }

    let sessionIds = sessionEvalLinks.map((s) => s.session_id);

    // Apply filters
    const conditions: SQL<unknown>[] = [
        inArray(sessions.id, sessionIds),
        isNull(sessions.deleted_at),
    ];

    if (filters.session_id) {
        conditions.push(eq(sessions.id, filters.session_id));
    }

    if (filters.type_id) {
        conditions.push(eq(sessions.type_id, filters.type_id));
    }

    if (filters.date_debut) {
        conditions.push(gte(sessions.date_debut, filters.date_debut));
    }

    if (filters.date_fin) {
        conditions.push(lte(sessions.date_fin, filters.date_fin));
    }

    const sessionsData = await db.query.sessions.findMany({
        where: and(...conditions),
        with: {
            type: true,
            status: true,
            formation: true,
        },
        orderBy: [desc(sessions.date_fin)],
    });

    const result = [];
    for (const session of sessionsData) {
        const dateConditions = getCandidatureDateConditions(filters);

        const sessionBaseConditions = [
            eq(candidatures.session_id, session.id),
            eq(candidatures.evaluateur_id, evaluateurId),
            isNull(candidatures.deleted_at),
            ...dateConditions,
        ];

        const [totalResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(and(...sessionBaseConditions));

        const [treatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...sessionBaseConditions,
                    sql`(${candidatures.categorie_id} IS NOT NULL OR ${candidatures.evaluation_id} IS NOT NULL)`,
                ),
            );

        const [evaluatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    ...sessionBaseConditions,
                    isNotNull(candidatures.evaluation_id),
                ),
            );

        result.push({
            session,
            assigned: totalResult?.count ?? 0,
            treated: treatedResult?.count ?? 0,
            evaluated: evaluatedResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get evaluateur recent activity
 */
async function getEvaluateurRecentActivity(conditions: SQL<unknown>[], limit: number = 10) {
    return db.query.candidatures.findMany({
        where: and(...conditions),
        with: {
            candidat: true,
            session: true,
            statut: true,
            categorie: true,
            evaluation: true,
        },
        orderBy: [desc(candidatures.updated_at)],
        limit,
    });
}

// ==================== LEGACY FUNCTIONS (for backward compatibility) ====================

/**
 * Get rejection analysis (by refusal reason)
 */
export async function getRejectionAnalysis(responsableId: number) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    // Get rejection counts by refusal reason
    return db
        .select({
            refusal_reason_id: candidatures.refusal_reason_id,
            refusal_reason_nom: refusalReasons.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(refusalReasons, eq(candidatures.refusal_reason_id, refusalReasons.id))
        .where(
            and(
                inArray(candidatures.session_id, ids),
                isNotNull(candidatures.refusal_reason_id),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.refusal_reason_id, refusalReasons.nom)
        .orderBy(desc(sql`count(*)`));
}

/**
 * Get categorization distribution
 */
export async function getCategorizationDistribution(responsableId: number) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    return db
        .select({
            categorie_id: candidatures.categorie_id,
            categorie_nom: categories.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(categories, eq(candidatures.categorie_id, categories.id))
        .where(
            and(
                inArray(candidatures.session_id, ids),
                isNotNull(candidatures.categorie_id),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.categorie_id, categories.nom)
        .orderBy(categories.nom);
}

/**
 * Get active sessions with progress
 */
export async function getActiveSessionsWithProgress(responsableId: number) {
    const sessionsData = await db.query.sessions.findMany({
        where: and(
            eq(sessions.responsable_id, responsableId),
            isNull(sessions.deleted_at),
        ),
        with: {
            type: true,
            status: true,
            formation: true,
        },
        orderBy: [desc(sessions.date_fin)],
    });

    // Get candidature counts for each session
    const result = [];
    for (const session of sessionsData) {
        const [totalResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    eq(candidatures.session_id, session.id),
                    isNull(candidatures.deleted_at),
                ),
            );

        const [evaluatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    eq(candidatures.session_id, session.id),
                    isNotNull(candidatures.evaluation_id),
                    isNull(candidatures.deleted_at),
                ),
            );

        result.push({
            session,
            total: totalResult?.count ?? 0,
            evaluated: evaluatedResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get recent activity (last updated candidatures)
 */
export async function getRecentActivity(responsableId: number, limit: number = 10) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    return db.query.candidatures.findMany({
        where: and(
            inArray(candidatures.session_id, ids),
            isNull(candidatures.deleted_at),
        ),
        with: {
            candidat: true,
            session: true,
            evaluateur: true,
            statut: true,
            categorie: true,
            evaluation: true,
        },
        orderBy: [desc(candidatures.updated_at)],
        limit,
    });
}

// ==================== STATISTIQUES PAGE (RESPONSABLE) ====================

/**
 * Compare sessions by type (EEF vs eCandidat)
 */
export async function getSessionTypeComparison(responsableId: number) {
    const sessionIds = await db
        .select({ id: sessions.id, type_id: sessions.type_id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    // Group sessions by type
    const typeGroups = new Map<number, number[]>();
    for (const s of sessionIds) {
        const arr = typeGroups.get(s.type_id) || [];
        arr.push(s.id);
        typeGroups.set(s.type_id, arr);
    }

    const result = [];

    for (const [typeId, ids] of typeGroups) {
        const type = await db.query.TypesCandidatures.findFirst({
            where: eq(TypesCandidatures.id, typeId),
        });

        const [totalResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    isNull(candidatures.deleted_at),
                ),
            );

        // Accepted
        const acceptedEval = await db.query.evaluations.findFirst({
            where: eq(evaluations.nom, "Accepté"),
        });
        const [acceptedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    acceptedEval ? eq(candidatures.evaluation_id, acceptedEval.id) : sql`false`,
                    isNull(candidatures.deleted_at),
                ),
            );

        // Rejected
        const rejectedEval = await db.query.evaluations.findFirst({
            where: eq(evaluations.nom, "Refusé"),
        });
        const [rejectedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    rejectedEval ? eq(candidatures.evaluation_id, rejectedEval.id) : sql`false`,
                    isNull(candidatures.deleted_at),
                ),
            );

        // Pending
        const [pendingResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    isNull(candidatures.evaluation_id),
                    isNull(candidatures.deleted_at),
                ),
            );

        result.push({
            type_id: typeId,
            type_nom: type?.nom ?? "Inconnu",
            total: totalResult?.count ?? 0,
            accepted: acceptedResult?.count ?? 0,
            rejected: rejectedResult?.count ?? 0,
            pending: pendingResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get evaluator workload stats
 */
export async function getEvaluatorsWorkload(responsableId: number) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    // Get all evaluateurs assigned to these sessions
    const evaluateurIds = await db
        .selectDistinct({ id: sessionEvaluateurs.utilisateur_id })
        .from(sessionEvaluateurs)
        .where(inArray(sessionEvaluateurs.session_id, ids));

    const result = [];

    for (const { id: evaluateurId } of evaluateurIds) {
        const evaluateur = await db.query.users.findFirst({
            where: eq(users.id, evaluateurId),
        });

        if (!evaluateur) continue;

        // Assigned
        const [assignedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    eq(candidatures.evaluateur_id, evaluateurId),
                    isNull(candidatures.deleted_at),
                ),
            );

        // Treated (has evaluation_id or categorie_id)
        const [treatedResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    eq(candidatures.evaluateur_id, evaluateurId),
                    sql`(${candidatures.evaluation_id} IS NOT NULL OR ${candidatures.categorie_id} IS NOT NULL)`,
                    isNull(candidatures.deleted_at),
                ),
            );

        // Pending (assigned but no evaluation_id and no categorie_id)
        const [pendingResult] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(candidatures)
            .where(
                and(
                    inArray(candidatures.session_id, ids),
                    eq(candidatures.evaluateur_id, evaluateurId),
                    isNull(candidatures.evaluation_id),
                    isNull(candidatures.categorie_id),
                    isNull(candidatures.deleted_at),
                ),
            );

        result.push({
            evaluateur_id: evaluateurId,
            evaluateur_nom: evaluateur.nom,
            evaluateur_prenom: evaluateur.prenom,
            assigned: assignedResult?.count ?? 0,
            treated: treatedResult?.count ?? 0,
            pending: pendingResult?.count ?? 0,
        });
    }

    return result;
}

/**
 * Get university statistics
 */
export async function getUniversityStats(responsableId: number, currentYear: number = new Date().getFullYear()) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    // Get all candidats with their universities for these sessions
    const candidaturesList = await db
        .select({
            candidat_id: candidatures.candidat_id,
            annee_universite_id: candidats.annee_universite_id,
            evaluation_id: candidatures.evaluation_id,
            created_at: candidatures.created_at,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .where(
            and(
                inArray(candidatures.session_id, ids),
                isNull(candidatures.deleted_at),
            ),
        );

    // Group by university
    const uniStats = new Map<number, {
        current_year: number;
        previous_years: number;
        recruited: number;
    }>();

    const acceptedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Accepté"),
    });

    for (const c of candidaturesList) {
        if (!c.annee_universite_id) continue;

        const stats = uniStats.get(c.annee_universite_id) || {
            current_year: 0,
            previous_years: 0,
            recruited: 0,
        };

        const year = c.created_at ? new Date(c.created_at).getFullYear() : currentYear;
        if (year === currentYear) {
            stats.current_year++;
        } else {
            stats.previous_years++;
        }

        if (acceptedEval && c.evaluation_id === acceptedEval.id) {
            stats.recruited++;
        }

        uniStats.set(c.annee_universite_id, stats);
    }

    // Fetch university details
    const result = [];
    for (const [uniId, stats] of uniStats) {
        const uni = await db.query.universites.findFirst({
            where: eq(universites.id, uniId),
        });

        if (uni) {
            const total = stats.current_year + stats.previous_years;
            result.push({
                universite_id: uniId,
                universite_nom: uni.nom,
                pays: uni.pays,
                candidatures_current_year: stats.current_year,
                candidatures_previous_years: stats.previous_years,
                recruited: stats.recruited,
                success_rate: total > 0 ? ((stats.recruited / total) * 100).toFixed(2) : "0.00",
            });
        }
    }

    return result.sort((a, b) => 
        (b.candidatures_current_year + b.candidatures_previous_years) - 
        (a.candidatures_current_year + a.candidatures_previous_years)
    );
}

/**
 * Get geographic distribution (by country)
 */
export async function getGeographicDistribution(responsableId: number) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    return db
        .select({
            pays: universites.pays,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(universites, eq(candidats.annee_universite_id, universites.id))
        .where(
            and(
                inArray(candidatures.session_id, ids),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(universites.pays)
        .orderBy(desc(sql`count(*)`));
}

/**
 * Get diploma level distribution
 */
export async function getDiplomaLevelDistribution(responsableId: number) {
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, responsableId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return [];
    }

    const ids = sessionIds.map((s) => s.id);

    return db
        .select({
            niveau_id: candidats.diplome_niveau_id,
            niveau_nom: niveaux.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(niveaux, eq(candidats.diplome_niveau_id, niveaux.id))
        .where(
            and(
                inArray(candidatures.session_id, ids),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidats.diplome_niveau_id, niveaux.nom)
        .orderBy(niveaux.nom);
}

// ==================== SESSION DATA STATS ====================

/**
 * Get session-specific data statistics
 */
export async function getSessionDataStats(sessionId: number) {
    // Total candidats
    const [totalResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        );

    // With PDF (files processed)
    const [withPdfResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNotNull(candidatures.pdf_path),
                isNull(candidatures.deleted_at),
            ),
        );

    // Missing files (no PDF)
    const [missingPdfResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.pdf_path),
                isNull(candidatures.deleted_at),
            ),
        );

    // Distribution by origin (using annee_universite)
    const originDistribution = await db
        .select({
            universite_id: candidats.annee_universite_id,
            universite_nom: universites.nom,
            pays: universites.pays,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .leftJoin(universites, eq(candidats.annee_universite_id, universites.id))
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidats.annee_universite_id, universites.nom, universites.pays)
        .orderBy(desc(sql`count(*)`));

    return {
        total_candidats: totalResult?.count ?? 0,
        files_processed: withPdfResult?.count ?? 0,
        missing_files: missingPdfResult?.count ?? 0,
        origin_distribution: originDistribution,
    };
}

// ==================== EVALUATEUR DASHBOARD ====================

/**
 * Get evaluateur personal stats
 */
export async function getEvaluateurPersonalStats(evaluateurId: number) {
    // Total assigned
    const [assignedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                isNull(candidatures.deleted_at),
            ),
        );

    // Categorized
    const [categorizedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                isNotNull(candidatures.categorie_id),
                isNull(candidatures.deleted_at),
            ),
        );

    // Evaluated
    const [evaluatedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                isNotNull(candidatures.evaluation_id),
                isNull(candidatures.deleted_at),
            ),
        );

    // Pending
    const [pendingResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                isNull(candidatures.evaluation_id),
                isNull(candidatures.categorie_id),
                isNull(candidatures.deleted_at),
            ),
        );

    // Accepted
    const acceptedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Accepté"),
    });
    const [acceptedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                acceptedEval ? eq(candidatures.evaluation_id, acceptedEval.id) : sql`false`,
                isNull(candidatures.deleted_at),
            ),
        );

    // Rejected
    const rejectedEval = await db.query.evaluations.findFirst({
        where: eq(evaluations.nom, "Refusé"),
    });
    const [rejectedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                rejectedEval ? eq(candidatures.evaluation_id, rejectedEval.id) : sql`false`,
                isNull(candidatures.deleted_at),
            ),
        );

    return {
        assigned: assignedResult?.count ?? 0,
        categorized: categorizedResult?.count ?? 0,
        evaluated: evaluatedResult?.count ?? 0,
        pending: pendingResult?.count ?? 0,
        accepted: acceptedResult?.count ?? 0,
        rejected: rejectedResult?.count ?? 0,
    };
}

/**
 * Get evaluateur rejection analysis
 */
export async function getEvaluateurRejectionAnalysis(evaluateurId: number) {
    return db
        .select({
            refusal_reason_id: candidatures.refusal_reason_id,
            refusal_reason_nom: refusalReasons.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(refusalReasons, eq(candidatures.refusal_reason_id, refusalReasons.id))
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                isNotNull(candidatures.refusal_reason_id),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.refusal_reason_id, refusalReasons.nom)
        .orderBy(desc(sql`count(*)`));
}

/**
 * Get evaluateur categorization distribution
 */
export async function getEvaluateurCategorizationDistribution(evaluateurId: number) {
    return db
        .select({
            categorie_id: candidatures.categorie_id,
            categorie_nom: categories.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(categories, eq(candidatures.categorie_id, categories.id))
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateurId),
                isNotNull(candidatures.categorie_id),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.categorie_id, categories.nom)
        .orderBy(categories.nom);
}

// ==================== GLOBAL SESSION STATS (used by existing /candidatures/stats) ====================

/**
 * Get full stats for a session (refactored from CandidatureRepository)
 */
export async function getSessionStats(sessionId: number) {
    // Total candidatures in session
    const [totalResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        );
    const total = totalResult?.count ?? 0;

    // Count by statut
    const byStatut = await db
        .select({
            statut_id: candidatures.statut_id,
            statut_nom: statuts.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(statuts, eq(candidatures.statut_id, statuts.id))
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.statut_id, statuts.nom);

    // Count by categorie
    const byCategorie = await db
        .select({
            categorie_id: candidatures.categorie_id,
            categorie_nom: categories.nom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .innerJoin(categories, eq(candidatures.categorie_id, categories.id))
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.categorie_id, categories.nom);

    // Count by evaluateur
    const byEvaluateur = await db
        .select({
            evaluateur_id: candidatures.evaluateur_id,
            evaluateur_nom: users.nom,
            evaluateur_prenom: users.prenom,
            count: sql<number>`count(*)::int`,
        })
        .from(candidatures)
        .leftJoin(users, eq(candidatures.evaluateur_id, users.id))
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.evaluateur_id, users.nom, users.prenom);

    // Unassigned
    const [unassignedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.evaluateur_id),
                isNull(candidatures.deleted_at),
            ),
        );
    const unassigned = unassignedResult?.count ?? 0;

    // Categorized
    const [categorizedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNotNull(candidatures.categorie_id),
                isNull(candidatures.deleted_at),
            ),
        );
    const categorized = categorizedResult?.count ?? 0;

    // Evaluated
    const [evaluatedResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNotNull(candidatures.evaluation_id),
                isNull(candidatures.deleted_at),
            ),
        );
    const evaluated = evaluatedResult?.count ?? 0;

    return {
        total,
        unassigned,
        categorized,
        evaluated,
        by_statut: byStatut,
        by_categorie: byCategorie,
        by_evaluateur: byEvaluateur,
    };
}
