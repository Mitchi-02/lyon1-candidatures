import { Request, Response } from "express";
import { CandidatureRepository } from "@/repositories/CandidatureRepository";
import { CandidatRepository } from "@/repositories/CandidatRepository";
import { UniversityStatsRepository } from "@/repositories/UniversityStatsRepository";
import GlobalError from "@/lib/GlobalError";
import {
    CandidatureResource,
    CandidatureListResource,
    CandidatResource,
} from "@/lib/resources";
import type {
    CandidatureUpdateInput,
    CandidatureFiltersInput,
    CandidatAnnotationUpdateInput,
} from "@/lib/schemas";
import * as StatsRepository from "@/repositories/StatsRepository";

const candidatureRepository = new CandidatureRepository();
const candidatRepository = new CandidatRepository();

/**
 * List candidatures assigned to the evaluateur with pagination
 * GET /evaluateur/candidatures?session_id=1&statut_id=1&page=1&page_size=10...
 */
export async function list(
    req: Request<unknown, unknown, unknown, CandidatureFiltersInput>,
    res: Response,
) {
    const filters = {
        ...req.query,
        evaluateur_id: req.user.userId, // Filter by logged-in evaluateur
    };

    const [candidatures, total, evaluationCounts] = await Promise.all([
        candidatureRepository.findAll(filters),
        candidatureRepository.count(filters),
        candidatureRepository.countByEvaluation(filters),
    ]);

    // Compute session-level pending count (status name 'en_attente'), ignore search
    let totalPending = 0;
    if (filters.session_id) {
        totalPending = await candidatureRepository.countEnAttente({
            session_id: filters.session_id,
        });
    }

    return res.status(200).json({
        data: candidatures.map(CandidatureListResource),
        meta: {
            total,
            page: req.query.page,
            page_size: req.query.page_size,
            by_evaluation: evaluationCounts,
            totalPending,
        },
    });
}

/**
 * Get a single candidature by ID (only if assigned to this evaluateur)
 * GET /evaluateur/candidatures/:id
 */
export async function get(req: Request<{ id: string }>, res: Response) {
    const candidature = await candidatureRepository.findById(
        Number(req.params.id),
    );

    if (!candidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    // Check if candidature is assigned to this evaluateur
    if (candidature.evaluateur_id !== req.user.userId) {
        throw new GlobalError("Accès non autorisé à cette candidature", 403);
    }

    return res.status(200).json({
        data: await CandidatureResource(candidature),
    });
}

/**
 * Update a candidature (only if assigned to this evaluateur)
 * PUT /evaluateur/candidatures/:id
 */
export async function update(
    req: Request<{ id: string }, unknown, CandidatureUpdateInput>,
    res: Response,
) {
    const id = Number(req.params.id);

    // Check if candidature exists
    const existingCandidature = await candidatureRepository.findById(id);
    if (!existingCandidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    // Check if candidature is assigned to this evaluateur
    if (existingCandidature.evaluateur_id !== req.user.userId) {
        throw new GlobalError(
            "Vous ne pouvez modifier que vos propres candidatures",
            403,
        );
    }

    // Prepare payload
    const payload = { ...req.body } as any;

    // If payload contains a statut change, validate it's one of the allowed statuses
    // for evaluateur: 'en_attente' or 'en_cours'. Reject otherwise.
    if (payload.hasOwnProperty("statut_id") && payload.statut_id != null) {
        const newStatutName = await candidatureRepository.getStatutNameById(
            Number(payload.statut_id),
        );
        if (newStatutName !== "en_attente" && newStatutName !== "en_cours") {
            throw new GlobalError(
                "Statut non autorisé pour un évaluateur",
                400,
            );
        }
    }

    // If attempting to set a categorie, ensure the candidature is (or will be)
    // in 'en_cours' (in progress). Effective statut is the new one if provided,
    // otherwise the existing one.
    const newCategorieId = payload.categorie_id;
    if (newCategorieId != null) {
        const effectiveStatutName = payload.statut_id
            ? await candidatureRepository.getStatutNameById(
                  Number(payload.statut_id),
              )
            : existingCandidature.statut?.nom;

        if (effectiveStatutName !== "en_cours") {
            throw new GlobalError(
                "Impossible de catégoriser tant que la candidature n'est pas en cours",
                400,
            );
        }
    }

    const candidature = await candidatureRepository.update(id, payload);

    if (!candidature) {
        throw new GlobalError(
            "Impossible de mettre à jour la candidature",
            500,
        );
    }

    return res.status(200).json({
        data: await CandidatureResource(candidature),
    });
}

/**
 * Get statistics for candidatures assigned to this evaluateur
 * GET /evaluateur/candidatures/stats?session_id=1
 */
export async function stats(req: Request, res: Response) {
    const session_id = Number(req.query.session_id);

    if (!session_id || isNaN(session_id)) {
        throw new GlobalError("L'ID de la session est requis", 400);
    }

    // Get all stats for the session
    const allStats = await StatsRepository.getSessionStats(session_id);

    // Filter by_evaluateur to only include this evaluateur
    const evaluateurStats = allStats.by_evaluateur.find(
        (e) => e.evaluateur_id === req.user.userId,
    );

    const myTotal = evaluateurStats?.count ?? 0;

    // Get detailed stats for candidatures assigned to this evaluateur
    const candidatures = await candidatureRepository.findAll({
        session_id,
        evaluateur_id: req.user.userId,
    });

    const categorized = candidatures.filter(
        (c) => c.categorie_id !== null,
    ).length;
    const evaluated = candidatures.filter(
        (c) => c.evaluation_id !== null,
    ).length;

    // Count by statut
    const byStatut = candidatures.reduce(
        (acc, c) => {
            const key = c.statut?.nom || "Inconnu";
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        },
        {} as Record<string, number>,
    );

    // Count by categorie
    const byCategorie = candidatures.reduce(
        (acc, c) => {
            if (c.categorie?.nom) {
                acc[c.categorie.nom] = (acc[c.categorie.nom] || 0) + 1;
            }
            return acc;
        },
        {} as Record<string, number>,
    );

    const percentages = {
        categorized:
            myTotal > 0 ? ((categorized / myTotal) * 100).toFixed(2) : "0.00",
        evaluated:
            myTotal > 0 ? ((evaluated / myTotal) * 100).toFixed(2) : "0.00",
    };

    return res.status(200).json({
        data: {
            total: myTotal,
            categorized,
            evaluated,
            percentages,
            by_statut: Object.entries(byStatut).map(([nom, count]) => ({
                statut_nom: nom,
                count,
            })),
            by_categorie: Object.entries(byCategorie).map(([nom, count]) => ({
                categorie_nom: nom,
                count,
            })),
        },
    });
}

/**
 * Update the annotation (candidat data) for a candidature
 * PUT /evaluateur/candidatures/:id/annotation
 */
export async function updateAnnotation(
    req: Request<{ id: string }, unknown, CandidatAnnotationUpdateInput>,
    res: Response,
) {
    const id = Number(req.params.id);

    // Check if candidature exists
    const existingCandidature = await candidatureRepository.findById(id);
    if (!existingCandidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    // Check if candidature is assigned to this evaluateur
    if (existingCandidature.evaluateur_id !== req.user.userId) {
        throw new GlobalError(
            "Vous ne pouvez annoter que vos propres candidatures",
            403,
        );
    }

    const updatedCandidat = await candidatRepository.updateAnnotation(
        existingCandidature.candidat_id,
        req.body,
    );

    if (!updatedCandidat) {
        throw new GlobalError("Impossible de mettre à jour l'annotation", 500);
    }

    return res.status(200).json({
        data: CandidatResource(updatedCandidat),
    });
}

/**
 * Get university statistics for a candidature's diploma university
 * GET /evaluateur/candidatures/:id/university-stats
 */
export async function getUniversityStats(
    req: Request<{ id: string }>,
    res: Response,
) {
    const id = Number(req.params.id);

    // Check if candidature exists and belongs to this evaluateur
    const candidature = await candidatureRepository.findById(id);
    if (!candidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    if (candidature.evaluateur_id !== req.user.userId) {
        throw new GlobalError("Accès non autorisé à cette candidature", 403);
    }

    const universiteId = candidature.candidat?.diplome_universite_id;
    if (!universiteId) {
        throw new GlobalError("Aucune université de diplôme associée", 404);
    }

    const formationId = candidature.session?.formation_id;
    if (!formationId) {
        throw new GlobalError("Aucune formation associée à cette session", 404);
    }

    const stats = await UniversityStatsRepository.getUniversityStats(
        universiteId,
        formationId,
    );

    if (!stats) {
        throw new GlobalError("Statistiques de l'université introuvables", 404);
    }

    return res.status(200).json({
        data: stats,
    });
}

/**
 * Get university history - list of past candidates from the same university
 * GET /evaluateur/candidatures/:id/university-history
 */
export async function getUniversityHistory(
    req: Request<{ id: string }, unknown, unknown, { limit?: string }>,
    res: Response,
) {
    const id = Number(req.params.id);
    const limit = Math.min(Number(req.query.limit) || 50, 100); // Max 100

    // Check if candidature exists and belongs to this evaluateur
    const candidature = await candidatureRepository.findById(id);
    if (!candidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    if (candidature.evaluateur_id !== req.user.userId) {
        throw new GlobalError("Accès non autorisé à cette candidature", 403);
    }

    const universiteId = candidature.candidat?.diplome_universite_id;
    if (!universiteId) {
        throw new GlobalError("Aucune université de diplôme associée", 404);
    }

    const history = await UniversityStatsRepository.getUniversityHistory(
        universiteId,
        limit,
    );

    return res.status(200).json({
        data: history,
    });
}
