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
 * Get dashboard stats for evaluateur - consolidated endpoint
 * GET /evaluateur/stats
 * 
 * Query params:
 * - session_id: Filter by specific session
 * - type_id: Filter by type (EEF or eCandidat)
 * - date_debut: Filter by start date (ISO format)
 * - date_fin: Filter by end date (ISO format)
 */
export async function getStats(req: Request, res: Response) {
    const evaluateurId = req.user.userId;
    const filters = parseFilters(req.query);

    const stats = await StatsRepository.getEvaluateurDashboardStats(evaluateurId, filters);

    // Calculate completion percentage
    const completionPercentage =
        stats.counts.assigned > 0
            ? (
                  ((stats.counts.categorized + stats.counts.evaluated) /
                      stats.counts.assigned) *
                  100
              ).toFixed(2)
            : "0.00";

    // Calculate total rejections for percentage
    const totalRejections = stats.rejection_analysis.reduce((sum, r) => sum + r.count, 0);

    return res.status(200).json({
        data: {
            overview: {
                assigned: stats.counts.assigned,
                completion_percentage: completionPercentage,
                categorized: stats.counts.categorized,
                evaluated: stats.counts.evaluated,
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
                assigned: s.assigned,
                treated: s.treated,
                evaluated: s.evaluated,
                progress:
                    s.assigned > 0 ? ((s.evaluated / s.assigned) * 100).toFixed(2) : "0.00",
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
                statut: c.statut?.nom ?? null,
                categorie: c.categorie?.nom ?? null,
                evaluation: c.evaluation?.nom ?? null,
                updated_at: c.updated_at,
            })),
        },
    });
}
