import { Request, Response } from "express";
import { db } from "@/lib/config/db";
import {
    candidatures,
    candidats,
    sessions,
    universites,
    niveaux,
    categories,
    evaluations,
    TypesCandidatures,
    users,
} from "@/models";
import {
    eq,
    and,
    desc,
    asc,
    sql,
    isNull,
    isNotNull,
    or,
    ilike,
    gte,
    lt,
    inArray,
} from "drizzle-orm";
import GlobalError from "@/lib/GlobalError";
import * as FormationsRepo from "@/repositories/admin/FormationsRepository";

/**
 * Helper: get session IDs for a formation
 */
async function getFormationSessionIds(formationId: number): Promise<number[]> {
    const formationSessions = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(and(eq(sessions.formation_id, formationId), isNull(sessions.deleted_at)));
    return formationSessions.map((s) => s.id);
}

/**
 * List treated candidatures for this responsable's formation (all sessions)
 * GET /responsable/historique/candidatures
 */
export async function listCandidatures(req: Request, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const sessionIds = await getFormationSessionIds(formation.id);
    if (sessionIds.length === 0) {
        return res.status(200).json({ data: [], meta: { total: 0, page: 1, page_size: 20 } });
    }

    const {
        page = 1,
        page_size = 20,
        search,
        session_id,
        categorie_id,
        evaluation_id,
        type_id,
        year,
        evaluateur_id,
        sort_by = "treated_at",
        sort_order = "desc",
    } = req.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(page_size) || 20));

    const conditions = [
        isNull(candidatures.deleted_at),
        inArray(candidatures.session_id, sessionIds),
        // Only treated: has categorie or evaluation
        or(
            isNotNull(candidatures.categorie_id),
            isNotNull(candidatures.evaluation_id),
        ),
    ];

    if (session_id) conditions.push(eq(candidatures.session_id, Number(session_id)));
    if (categorie_id) conditions.push(eq(candidatures.categorie_id, Number(categorie_id)));
    if (evaluation_id) conditions.push(eq(candidatures.evaluation_id, Number(evaluation_id)));
    if (type_id) conditions.push(eq(candidatures.type_id, Number(type_id)));
    if (evaluateur_id) conditions.push(eq(candidatures.evaluateur_id, Number(evaluateur_id)));

    if (year) {
        conditions.push(gte(sessions.date_debut, `${year}-01-01`));
        conditions.push(lt(sessions.date_debut, `${Number(year) + 1}-01-01`));
    }

    if (search) {
        const searchPattern = `%${search}%`;
        const matchingCandidats = await db
            .select({ id: candidats.id })
            .from(candidats)
            .where(
                or(
                    ilike(candidats.nom, searchPattern),
                    ilike(candidats.prenom, searchPattern),
                    ilike(candidats.ine, searchPattern),
                ),
            );
        const candidatIds = matchingCandidats.map((c) => c.id);
        if (candidatIds.length === 0) {
            return res.status(200).json({ data: [], meta: { total: 0, page: pageNum, page_size: pageSize } });
        }
        conditions.push(inArray(candidatures.candidat_id, candidatIds));
    }

    const orderDir = sort_order === "asc" ? asc : desc;
    let orderColumn;
    switch (sort_by) {
        case "candidat_nom":
            orderColumn = orderDir(candidats.nom);
            break;
        case "session_nom":
            orderColumn = orderDir(sessions.nom);
            break;
        default:
            orderColumn = orderDir(candidatures.treated_at);
    }

    const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(candidatures)
        .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
        .where(and(...conditions));

    const total = Number(countResult[0]?.count || 0);

    const rows = await db
        .select({
            id: candidatures.id,
            bordereau: candidatures.bordereau,
            id_externe: candidatures.id_externe,
            treated_at: candidatures.treated_at,
            created_at: candidatures.created_at,
            updated_at: candidatures.updated_at,
            candidat_id: candidats.id,
            candidat_ine: candidats.ine,
            candidat_nom: candidats.nom,
            candidat_prenom: candidats.prenom,
            candidat_email: candidats.email,
            session_id: sessions.id,
            session_nom: sessions.nom,
            session_date_debut: sessions.date_debut,
            session_date_fin: sessions.date_fin,
            session_type_id: sessions.type_id,
            categorie_id: categories.id,
            categorie_nom: categories.nom,
            evaluation_id_val: evaluations.id,
            evaluation_nom: evaluations.nom,
            type_id_val: TypesCandidatures.id,
            type_nom: TypesCandidatures.nom,
            evaluateur_id: users.id,
            evaluateur_nom: users.nom,
            evaluateur_prenom: users.prenom,
            session_type_nom: sql<string>`st.nom`,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
        .leftJoin(categories, eq(candidatures.categorie_id, categories.id))
        .leftJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
        .leftJoin(TypesCandidatures, eq(candidatures.type_id, TypesCandidatures.id))
        .leftJoin(users, eq(candidatures.evaluateur_id, users.id))
        .leftJoin(sql`types_candidatures st`, sql`st.id = ${sessions.type_id}`)
        .where(and(...conditions))
        .orderBy(orderColumn)
        .limit(pageSize)
        .offset((pageNum - 1) * pageSize);

    const data = rows.map((r) => ({
        id: r.id,
        candidat: {
            id: r.candidat_id,
            ine: r.candidat_ine,
            nom: r.candidat_nom,
            prenom: r.candidat_prenom,
            email: r.candidat_email,
        },
        session: {
            id: r.session_id,
            nom: r.session_nom,
            type: r.session_type_id
                ? { id: r.session_type_id, nom: r.session_type_nom }
                : null,
            date_debut: r.session_date_debut,
            date_fin: r.session_date_fin,
        },
        categorie: r.categorie_id ? { id: r.categorie_id, nom: r.categorie_nom } : null,
        evaluation: r.evaluation_id_val ? { id: r.evaluation_id_val, nom: r.evaluation_nom } : null,
        type: r.type_id_val ? { id: r.type_id_val, nom: r.type_nom } : null,
        evaluateur: r.evaluateur_id ? { id: r.evaluateur_id, nom: r.evaluateur_nom, prenom: r.evaluateur_prenom } : null,
        bordereau: r.bordereau,
        id_externe: r.id_externe,
        treated_at: r.treated_at,
        created_at: r.created_at,
        updated_at: r.updated_at,
    }));

    return res.status(200).json({
        data,
        meta: { total, page: pageNum, page_size: pageSize },
    });
}

/**
 * List university statistics for this responsable's formation
 * GET /responsable/historique/universites
 */
export async function listUniversites(req: Request, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const sessionIds = await getFormationSessionIds(formation.id);
    if (sessionIds.length === 0) {
        return res.status(200).json({
            data: [],
            meta: { total: 0, page: 1, page_size: 20 },
            aggregates: { total_candidatures: 0, total_accepted: 0, total_refused: 0, overall_acceptance_rate: 0, universities_count: 0 },
        });
    }

    const {
        page = 1,
        page_size = 20,
        search,
        session_id,
        year,
        sort_by = "candidatures_total",
        sort_order = "desc",
    } = req.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(page_size) || 20));
    const currentYear = new Date().getFullYear();

    const baseConds = [
        isNull(candidatures.deleted_at),
        inArray(candidatures.session_id, sessionIds),
    ];
    if (session_id) baseConds.push(eq(candidatures.session_id, Number(session_id)));
    if (year) {
        baseConds.push(gte(sessions.date_debut, `${year}-01-01`));
        baseConds.push(lt(sessions.date_debut, `${Number(year) + 1}-01-01`));
    }

    const uniConds = [isNull(universites.deleted_at)];
    if (search) uniConds.push(ilike(universites.nom, `%${search}%`));

    // Get university IDs that have candidatures in this formation
    const uniIdsQuery = await db
        .selectDistinct({ universite_id: candidats.diplome_universite_id })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
        .where(and(...baseConds, isNotNull(candidats.diplome_universite_id)));

    const uniIds = uniIdsQuery
        .map((r) => r.universite_id)
        .filter((id): id is number => id !== null);

    if (uniIds.length === 0) {
        return res.status(200).json({
            data: [],
            meta: { total: 0, page: pageNum, page_size: pageSize },
            aggregates: { total_candidatures: 0, total_accepted: 0, total_refused: 0, overall_acceptance_rate: 0, universities_count: 0 },
        });
    }

    const allUniversites = await db.query.universites.findMany({
        where: and(inArray(universites.id, uniIds), ...uniConds),
    });

    const totalUnis = allUniversites.length;

    const uniStatsMap = new Map<number, {
        candidatures_current_year: number;
        candidatures_previous_years: number;
        candidatures_total: number;
        candidatures_accepted: number;
        candidatures_refused: number;
        candidatures_pending: number;
        acceptance_rate: number;
    }>();

    for (const uni of allUniversites) {
        const uniBaseConds = [...baseConds, eq(candidats.diplome_universite_id, uni.id)];

        const [totalRes, currentRes, acceptedRes, refusedRes] = await Promise.all([
            db.select({ count: sql<number>`count(*)` })
                .from(candidatures).innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
                .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
                .where(and(...uniBaseConds)),
            db.select({ count: sql<number>`count(*)` })
                .from(candidatures).innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
                .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
                .where(and(...uniBaseConds, gte(sessions.date_debut, `${currentYear}-01-01`))),
            db.select({ count: sql<number>`count(*)` })
                .from(candidatures).innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
                .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
                .innerJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
                .where(and(...uniBaseConds, eq(evaluations.nom, "Accepté"))),
            db.select({ count: sql<number>`count(*)` })
                .from(candidatures).innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
                .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
                .innerJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
                .where(and(...uniBaseConds, eq(evaluations.nom, "Refusé"))),
        ]);

        const total = Number(totalRes[0]?.count || 0);
        const current = Number(currentRes[0]?.count || 0);
        const accepted = Number(acceptedRes[0]?.count || 0);
        const refused = Number(refusedRes[0]?.count || 0);

        uniStatsMap.set(uni.id, {
            candidatures_current_year: current,
            candidatures_previous_years: total - current,
            candidatures_total: total,
            candidatures_accepted: accepted,
            candidatures_refused: refused,
            candidatures_pending: total - accepted - refused,
            acceptance_rate: accepted + refused > 0 ? (accepted / (accepted + refused)) * 100 : 0,
        });
    }

    // Sort
    allUniversites.sort((a, b) => {
        const statsA = uniStatsMap.get(a.id)!;
        const statsB = uniStatsMap.get(b.id)!;
        switch (sort_by) {
            case "nom":
                return sort_order === "asc" ? a.nom.localeCompare(b.nom) : b.nom.localeCompare(a.nom);
            case "candidatures_accepted":
                return sort_order === "asc" ? statsA.candidatures_accepted - statsB.candidatures_accepted : statsB.candidatures_accepted - statsA.candidatures_accepted;
            case "acceptance_rate":
                return sort_order === "asc" ? statsA.acceptance_rate - statsB.acceptance_rate : statsB.acceptance_rate - statsA.acceptance_rate;
            default:
                return sort_order === "asc" ? statsA.candidatures_total - statsB.candidatures_total : statsB.candidatures_total - statsA.candidatures_total;
        }
    });

    const paginatedUnis = allUniversites.slice((pageNum - 1) * pageSize, pageNum * pageSize);

    const data = await Promise.all(
        paginatedUnis.map(async (uni) => {
            const stats = uniStatsMap.get(uni.id)!;

            const uniLevelConds = [...baseConds, eq(candidats.diplome_universite_id, uni.id)];
            const levelsResult = await db
                .select({
                    niveau_id: niveaux.id,
                    niveau_nom: niveaux.nom,
                    count: sql<number>`count(*)`,
                    accepted: sql<number>`count(case when ${evaluations.nom} = 'Accepté' then 1 end)`,
                })
                .from(candidatures)
                .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
                .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
                .leftJoin(niveaux, eq(candidats.diplome_niveau_id, niveaux.id))
                .leftJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
                .where(and(...uniLevelConds, isNotNull(candidats.diplome_niveau_id)))
                .groupBy(niveaux.id, niveaux.nom);

            return {
                universite: { id: uni.id, nom: uni.nom, pays: uni.pays },
                statistics: stats,
                levels_breakdown: levelsResult.map((l) => ({
                    niveau: { id: l.niveau_id!, nom: l.niveau_nom! },
                    count: Number(l.count),
                    accepted: Number(l.accepted),
                })),
            };
        }),
    );

    let totalCandidatures = 0, totalAccepted = 0, totalRefused = 0;
    for (const stats of uniStatsMap.values()) {
        totalCandidatures += stats.candidatures_total;
        totalAccepted += stats.candidatures_accepted;
        totalRefused += stats.candidatures_refused;
    }

    return res.status(200).json({
        data,
        meta: { total: totalUnis, page: pageNum, page_size: pageSize },
        aggregates: {
            total_candidatures: totalCandidatures,
            total_accepted: totalAccepted,
            total_refused: totalRefused,
            overall_acceptance_rate: totalAccepted + totalRefused > 0
                ? Number(((totalAccepted / (totalAccepted + totalRefused)) * 100).toFixed(1))
                : 0,
            universities_count: totalUnis,
        },
    });
}

/**
 * Get candidatures for a specific university (responsable scope)
 * GET /responsable/historique/universites/:universite_id/candidatures
 */
export async function getUniversiteCandidatures(
    req: Request<{ universite_id: string }>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const sessionIds = await getFormationSessionIds(formation.id);
    if (sessionIds.length === 0) {
        return res.status(200).json({ data: [], meta: { total: 0, page: 1, page_size: 20 }, universite: null });
    }

    const universiteId = Number(req.params.universite_id);
    const {
        page = 1,
        page_size = 20,
        session_id,
        year,
        categorie_id,
        evaluation_id,
    } = req.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(page_size) || 20));

    const universite = await db.query.universites.findFirst({
        where: and(eq(universites.id, universiteId), isNull(universites.deleted_at)),
    });
    if (!universite) throw new GlobalError("Université introuvable", 404);

    const conditions = [
        isNull(candidatures.deleted_at),
        inArray(candidatures.session_id, sessionIds),
        eq(candidats.diplome_universite_id, universiteId),
    ];

    if (session_id) conditions.push(eq(candidatures.session_id, Number(session_id)));
    if (categorie_id) conditions.push(eq(candidatures.categorie_id, Number(categorie_id)));
    if (evaluation_id) conditions.push(eq(candidatures.evaluation_id, Number(evaluation_id)));
    if (year) {
        conditions.push(gte(sessions.date_debut, `${year}-01-01`));
        conditions.push(lt(sessions.date_debut, `${Number(year) + 1}-01-01`));
    }

    const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
        .where(and(...conditions));

    const total = Number(countResult[0]?.count || 0);

    const rows = await db
        .select({
            id: candidatures.id,
            candidat_id: candidats.id,
            candidat_ine: candidats.ine,
            candidat_nom: candidats.nom,
            candidat_prenom: candidats.prenom,
            candidat_email: candidats.email,
            session_id: sessions.id,
            session_nom: sessions.nom,
            diplome_annee: candidats.diplome_annee,
            diplome_niveau_id: niveaux.id,
            diplome_niveau_nom: niveaux.nom,
            diplome_moyenne: candidats.diplome_moyenne,
            categorie_id: categories.id,
            categorie_nom: categories.nom,
            evaluation_id_val: evaluations.id,
            evaluation_nom: evaluations.nom,
            evaluateur_id: users.id,
            evaluateur_nom: users.nom,
            evaluateur_prenom: users.prenom,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
        .leftJoin(niveaux, eq(candidats.diplome_niveau_id, niveaux.id))
        .leftJoin(categories, eq(candidatures.categorie_id, categories.id))
        .leftJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
        .leftJoin(users, eq(candidatures.evaluateur_id, users.id))
        .where(and(...conditions))
        .orderBy(desc(candidats.diplome_annee))
        .limit(pageSize)
        .offset((pageNum - 1) * pageSize);

    const data = rows.map((r) => ({
        id: r.id,
        candidat: { id: r.candidat_id, ine: r.candidat_ine, nom: r.candidat_nom, prenom: r.candidat_prenom, email: r.candidat_email },
        session: { id: r.session_id, nom: r.session_nom },
        diplome_annee: r.diplome_annee,
        diplome_niveau: r.diplome_niveau_id ? { id: r.diplome_niveau_id, nom: r.diplome_niveau_nom } : null,
        diplome_moyenne: r.diplome_moyenne ? parseFloat(r.diplome_moyenne) : null,
        categorie: r.categorie_id ? { id: r.categorie_id, nom: r.categorie_nom } : null,
        evaluation: r.evaluation_id_val ? { id: r.evaluation_id_val, nom: r.evaluation_nom } : null,
        evaluateur: r.evaluateur_id ? { id: r.evaluateur_id, nom: r.evaluateur_nom, prenom: r.evaluateur_prenom } : null,
    }));

    return res.status(200).json({
        data,
        meta: { total, page: pageNum, page_size: pageSize },
        universite: { id: universite.id, nom: universite.nom, pays: universite.pays },
    });
}

/**
 * Get summary statistics for responsable history
 * GET /responsable/historique/stats
 */
export async function getStats(req: Request, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const sessionIds = await getFormationSessionIds(formation.id);
    if (sessionIds.length === 0) {
        return res.status(200).json({
            data: {
                total_candidatures_treated: 0,
                candidatures_by_category: { oui_plus_plus: 0, oui: 0, peut_etre: 0, non: 0 },
                candidatures_by_evaluation: { accepted: 0, refused: 0, pending: 0 },
                sessions_count: 0,
                universities_encountered: 0,
                average_per_session: 0,
            },
        });
    }

    const baseConds = [
        isNull(candidatures.deleted_at),
        inArray(candidatures.session_id, sessionIds),
    ];

    const totalTreatedRes = await db
        .select({ count: sql<number>`count(*)` })
        .from(candidatures)
        .where(and(...baseConds, or(isNotNull(candidatures.categorie_id), isNotNull(candidatures.evaluation_id))));

    const byCategoryRes = await db
        .select({ nom: categories.nom, count: sql<number>`count(*)` })
        .from(candidatures)
        .innerJoin(categories, eq(candidatures.categorie_id, categories.id))
        .where(and(...baseConds))
        .groupBy(categories.nom);

    const categoryMap: Record<string, number> = {};
    for (const row of byCategoryRes) categoryMap[row.nom] = Number(row.count);

    const byEvalRes = await db
        .select({ nom: evaluations.nom, count: sql<number>`count(*)` })
        .from(candidatures)
        .innerJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
        .where(and(...baseConds))
        .groupBy(evaluations.nom);

    const evalMap: Record<string, number> = {};
    for (const row of byEvalRes) evalMap[row.nom] = Number(row.count);

    const totalAssignedRes = await db
        .select({ count: sql<number>`count(*)` })
        .from(candidatures)
        .where(and(...baseConds));
    const totalAssigned = Number(totalAssignedRes[0]?.count || 0);
    const evaluated = Object.values(evalMap).reduce((a, b) => a + b, 0);

    const unisRes = await db
        .selectDistinct({ uni_id: candidats.diplome_universite_id })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .where(and(...baseConds, isNotNull(candidats.diplome_universite_id)));

    const totalTreated = Number(totalTreatedRes[0]?.count || 0);

    return res.status(200).json({
        data: {
            total_candidatures_treated: totalTreated,
            candidatures_by_category: {
                oui_plus_plus: categoryMap["Oui++"] || 0,
                oui: categoryMap["Oui"] || 0,
                peut_etre: categoryMap["Peut-être"] || 0,
                non: categoryMap["Non"] || 0,
            },
            candidatures_by_evaluation: {
                accepted: evalMap["Accepté"] || 0,
                refused: evalMap["Refusé"] || 0,
                pending: totalAssigned - evaluated,
            },
            sessions_count: sessionIds.length,
            universities_encountered: unisRes.length,
            average_per_session: sessionIds.length > 0 ? Math.round(totalTreated / sessionIds.length) : 0,
        },
    });
}
