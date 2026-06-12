import { Request, Response } from "express";
import * as StatsRepository from "@/repositories/StatsRepository";
import { StatsFilters } from "@/repositories/StatsRepository";

/**
 * Parse stats filters from query params
 */
function parseFilters(query: Record<string, unknown>): StatsFilters {
    const filters: StatsFilters = {};

    if (query.session_id) {
        const sessionId = Number(query.session_id);
        if (!isNaN(sessionId)) {
            filters.session_id = sessionId;
        }
    }

    if (query.type_id) {
        const typeId = Number(query.type_id);
        if (!isNaN(typeId)) {
            filters.type_id = typeId;
        }
    }

    if (query.date_debut && typeof query.date_debut === "string") {
        filters.date_debut = query.date_debut;
    }

    if (query.date_fin && typeof query.date_fin === "string") {
        filters.date_fin = query.date_fin;
    }

    return filters;
}

/**
 * Get dashboard stats for responsable - consolidated endpoint
 * GET /responsable/stats
 * 
 * Query params:
 * - session_id: Filter by specific session
 * - type_id: Filter by type (EEF or eCandidat)
 * - date_debut: Filter by start date (ISO format)
 * - date_fin: Filter by end date (ISO format)
 */
export async function getStats(req: Request, res: Response) {
    const responsableId = req.user.userId;
    const filters = parseFilters(req.query);

    const stats = await StatsRepository.getResponsableDashboardStats(responsableId, filters);

    // Calculate percentages
    const evaluationPercentage =
        stats.counts.total > 0
            ? ((stats.counts.evaluated / stats.counts.total) * 100).toFixed(2)
            : "0.00";

    // Calculate total rejections for percentage
    const totalRejections = stats.rejection_analysis.reduce((sum, r) => sum + r.count, 0);

    return res.status(200).json({
        data: {
            overview: {
                total_candidatures: stats.counts.total,
                evaluation_percentage: evaluationPercentage,
                categorized: stats.counts.categorized,
                pending: stats.counts.pending,
                accepted: stats.counts.accepted,
                rejected: stats.counts.rejected,
            },
            rejection_analysis: stats.rejection_analysis.map((r) => ({
                reason_id: r.refusal_reason_id,
                reason: r.refusal_reason_nom,
                count: r.count,
                percentage:
                    totalRejections > 0
                        ? ((r.count / totalRejections) * 100).toFixed(2)
                        : "0.00",
            })),
            categorization_distribution: stats.categorization_distribution.map((c) => ({
                categorie_id: c.categorie_id,
                categorie: c.categorie_nom,
                count: c.count,
                percentage:
                    stats.counts.categorized > 0
                        ? ((c.count / stats.counts.categorized) * 100).toFixed(2)
                        : "0.00",
            })),
            sessions: stats.sessions.map((s) => ({
                id: s.session.id,
                nom: s.session.nom,
                date_debut: s.session.date_debut,
                date_fin: s.session.date_fin,
                type: s.session.type?.nom ?? null,
                status: s.session.status?.nom ?? null,
                total: s.total,
                treated: s.treated,
                evaluated: s.evaluated,
                progress:
                    s.total > 0 ? ((s.evaluated / s.total) * 100).toFixed(2) : "0.00",
            })),
            recent_activity: stats.recent_activity.map((c) => ({
                id: c.id,
                candidat: c.candidat
                    ? {
                          id: c.candidat.id,
                          nom: c.candidat.nom,
                          prenom: c.candidat.prenom,
                      }
                    : null,
                session: c.session
                    ? {
                          id: c.session.id,
                          nom: c.session.nom,
                      }
                    : null,
                evaluateur: c.evaluateur
                    ? {
                          id: c.evaluateur.id,
                          nom: c.evaluateur.nom,
                          prenom: c.evaluateur.prenom,
                      }
                    : null,
                statut: c.statut?.nom ?? null,
                categorie: c.categorie?.nom ?? null,
                evaluation: c.evaluation?.nom ?? null,
                updated_at: c.updated_at,
            })),
        },
    });
}

/**
 * Get detailed stats for responsable - consolidated endpoint
 * GET /responsable/stats/detailed
 * 
 * Query params:
 * - session_id: Filter by specific session
 * - type_id: Filter by type (EEF or eCandidat)
 * - date_debut: Filter by start date (ISO format)
 * - date_fin: Filter by end date (ISO format)
 */
export async function getDetailedStats(req: Request, res: Response) {
    const responsableId = req.user.userId;
    const filters = parseFilters(req.query);

    const stats = await StatsRepository.getResponsableDetailedStats(responsableId, filters);

    // Calculate totals for session comparison
    const sessionTotals = stats.session_comparison.reduce(
        (acc, c) => ({
            total: acc.total + c.total,
            accepted: acc.accepted + c.accepted,
            rejected: acc.rejected + c.rejected,
            pending: acc.pending + c.pending,
        }),
        { total: 0, accepted: 0, rejected: 0, pending: 0 },
    );

    // Calculate total assigned for workload percentage
    const totalAssigned = stats.evaluators_workload.reduce((sum, e) => sum + e.assigned, 0);

    // Calculate total for geographic distribution
    const geoTotal = stats.geographic_distribution.reduce((sum, d) => sum + d.count, 0);

    // Calculate total for diploma levels
    const diplomaTotal = stats.diploma_levels.reduce((sum, d) => sum + d.count, 0);

    return res.status(200).json({
        data: {
            session_comparison: {
                by_type: stats.session_comparison.map((c) => ({
                    type_id: c.type_id,
                    type: c.type_nom,
                    total: c.total,
                    evaluated: c.evaluated,
                    categorized: c.categorized,
                    accepted: c.accepted,
                    rejected: c.rejected,
                    pending: c.pending,
                    acceptance_rate:
                        c.total > 0 ? ((c.accepted / c.total) * 100).toFixed(2) : "0.00",
                })),
                totals: sessionTotals,
            },
            evaluators_workload: stats.evaluators_workload.map((e) => ({
                evaluateur_id: e.evaluateur_id,
                nom: e.evaluateur_nom,
                prenom: e.evaluateur_prenom,
                assigned: e.assigned,
                treated: e.treated,
                pending: e.pending,
                workload_percentage:
                    totalAssigned > 0
                        ? ((e.assigned / totalAssigned) * 100).toFixed(2)
                        : "0.00",
                completion_rate:
                    e.assigned > 0 ? ((e.treated / e.assigned) * 100).toFixed(2) : "0.00",
            })),
            university_stats: stats.university_stats.map((u) => ({
                universite_id: u.universite_id,
                nom: u.universite_nom,
                pays: u.pays,
                candidatures_current_year: u.candidatures_current_year,
                candidatures_previous_years: u.candidatures_previous_years,
                recruited: u.recruited,
                success_rate: u.success_rate,
            })),
            geographic_distribution: stats.geographic_distribution.map((d) => ({
                pays: d.pays,
                count: d.count,
                percentage: geoTotal > 0 ? ((d.count / geoTotal) * 100).toFixed(2) : "0.00",
            })),
            diploma_levels: stats.diploma_levels.map((d) => ({
                niveau_id: d.niveau_id,
                niveau: d.niveau_nom,
                count: d.count,
                percentage: diplomaTotal > 0 ? ((d.count / diplomaTotal) * 100).toFixed(2) : "0.00",
            })),
        },
    });
}
