import { Request, Response } from "express";
import { CandidatureRepository } from "@/repositories/CandidatureRepository";
import { UniversityStatsRepository } from "@/repositories/UniversityStatsRepository";
import * as FormationsRepo from "@/repositories/admin/FormationsRepository";
import * as StatsRepository from "@/repositories/StatsRepository";
import GlobalError from "@/lib/GlobalError";
import { CandidatureResource, CandidatureListResource } from "@/lib/resources";
import {
    CandidatureCreateInput,
    CandidatureUpdateInput,
    CandidatureFiltersInput,
    CandidatureFiltersSchema,
    DistributeCandidaturesInput,
} from "@/lib/schemas";
import { CandidatRepository } from "@/repositories/CandidatRepository";
import { CandidatAnnotationUpdateInput } from "@/lib/schemas";

const candidatureRepository = new CandidatureRepository();
const candidatRepository = new CandidatRepository();

/**
 * List candidatures with filters and pagination
 * GET /candidatures?session_id=1&evaluateur_id=2&statut_id=1&page=1&page_size=10...
 */
export async function list(
    req: Request<unknown, unknown, unknown, CandidatureFiltersInput>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const filters = {
        ...CandidatureFiltersSchema.parse(req.query),
        formation_id: formation.id,
    };

    const [candidatures, total, evaluationCounts] = await Promise.all([
        candidatureRepository.findAll(filters),
        candidatureRepository.count(filters),
        candidatureRepository.countByEvaluation(filters),
    ]);

    return res.status(200).json({
        data: candidatures.map(CandidatureListResource),
        meta: {
            total,
            page: req.query.page,
            page_size: req.query.page_size,
            by_evaluation: evaluationCounts,
        },
    });
}

/**
 * Get a single candidature by ID
 * GET /candidatures/:id
 */
export async function get(req: Request<{ id: string }>, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const candidature = await candidatureRepository.findById(
        Number(req.params.id),
        formation.id,
    );

    if (!candidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    return res.status(200).json({
        data: await CandidatureResource(candidature as any),
    });
}

/**
 * Create a new candidature
 * POST /candidatures
 */
export async function create(
    req: Request<unknown, unknown, CandidatureCreateInput>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const candidature = await candidatureRepository.create(
        req.body,
        formation.id,
    );

    if (!candidature) {
        throw new GlobalError("Impossible de créer la candidature", 500);
    }

    return res.status(201).json({
        data: await CandidatureResource(candidature as any),
    });
}

/**
 * Update a candidature
 * PUT /candidatures/:id
 */
export async function update(
    req: Request<{ id: string }, unknown, CandidatureUpdateInput>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const id = Number(req.params.id);

    // Check if candidature exists within formation scope
    const exists = await candidatureRepository.exists(id, formation.id);
    if (!exists) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    const candidature = await candidatureRepository.update(id, req.body);

    if (!candidature) {
        throw new GlobalError(
            "Impossible de mettre à jour la candidature",
            500,
        );
    }

    return res.status(200).json({
        data: await CandidatureResource(candidature as any),
    });
}

/**
 * Delete a candidature (soft delete)
 * DELETE /candidatures/:id
 */
export async function remove(req: Request<{ id: string }>, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const id = Number(req.params.id);

    const exists = await candidatureRepository.exists(id, formation.id);
    if (!exists) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    await candidatureRepository.delete(id);
    return res.status(204).send();
}

/**
 * Get statistics for a session
 * GET /candidatures/stats?session_id=1
 */
export async function stats(req: Request, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const session_id = Number(req.query.session_id);

    if (!session_id || isNaN(session_id)) {
        throw new GlobalError("L'ID de la session est requis", 400);
    }

    const statistics = await StatsRepository.getSessionStats(session_id);

    // Calculate percentages
    const total = statistics.total;
    const percentages = {
        categorized:
            total > 0
                ? ((statistics.categorized / total) * 100).toFixed(2)
                : "0.00",
        evaluated:
            total > 0
                ? ((statistics.evaluated / total) * 100).toFixed(2)
                : "0.00",
        unassigned:
            total > 0
                ? ((statistics.unassigned / total) * 100).toFixed(2)
                : "0.00",
    };

    return res.status(200).json({
        data: {
            total: statistics.total,
            unassigned: statistics.unassigned,
            categorized: statistics.categorized,
            evaluated: statistics.evaluated,
            percentages,
            by_statut: statistics.by_statut,
            by_categorie: statistics.by_categorie,
            by_evaluateur: statistics.by_evaluateur.map((e) => ({
                evaluateur_id: e.evaluateur_id,
                evaluateur_nom: e.evaluateur_id
                    ? `${e.evaluateur_prenom} ${e.evaluateur_nom}`
                    : "Non assigné",
                count: e.count,
                percentage:
                    total > 0 ? ((e.count / total) * 100).toFixed(2) : "0.00",
            })),
        },
    });
}

/**
 * Distribute candidatures across evaluators
 * POST /candidatures/distribute
 */
export async function distribute(
    req: Request<unknown, unknown, DistributeCandidaturesInput>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const { session_id, distribution, mode } = req.body;

    // Get candidature IDs based on mode
    const candidatureIds = await candidatureRepository.getSessionCandidatureIds(
        session_id,
        mode === "unassigned",
    );

    if (candidatureIds.length === 0) {
        return res.status(200).json({ data: { updated: 0, total: 0 } });
    }

    // Build assignments: distribute according to provided counts
    const assignments: { candidature_id: number; evaluateur_id: number }[] = [];
    let index = 0;

    for (const { evaluateur_id, count } of distribution) {
        for (let i = 0; i < count && index < candidatureIds.length; i++) {
            assignments.push({
                candidature_id: candidatureIds[index++],
                evaluateur_id,
            });
        }
    }

    // Remaining candidatures get round-robin'd across all evaluators in distribution
    const evaluateurIds = distribution.map((d) => d.evaluateur_id);
    let rrIndex = 0;
    while (index < candidatureIds.length) {
        assignments.push({
            candidature_id: candidatureIds[index++],
            evaluateur_id: evaluateurIds[rrIndex++ % evaluateurIds.length],
        });
    }

    const updated = await candidatureRepository.bulkAssignEvaluateurs(
        assignments,
    );

    return res.status(200).json({
        data: { updated, total: candidatureIds.length },
    });
}

/**
 * Get candidature history for a candidat
 * GET /candidatures/history/:candidat_id
 */
export async function history(
    req: Request<{ candidat_id: string }>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const candidatId = Number(req.params.candidat_id);

    const candidatures = await candidatureRepository.findByCandidatId(
        candidatId,
        formation.id,
    );

    return res.status(200).json({
        data: candidatures.map(CandidatureListResource),
    });
}

/**
 * Get university statistics for a candidature's diploma university
 * GET /responsable/candidatures/:id/university-stats
 */
export async function getUniversityStats(
    req: Request<{ id: string }>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const id = Number(req.params.id);

    // Check if candidature exists within formation scope
    const candidature = await candidatureRepository.findById(id, formation.id);
    if (!candidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    const universiteId = candidature.candidat?.diplome_universite_id;
    if (!universiteId) {
        throw new GlobalError("Aucune université de diplôme associée", 404);
    }

    const stats = await UniversityStatsRepository.getUniversityStats(
        universiteId,
        formation.id,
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
 * GET /responsable/candidatures/:id/university-history
 */
export async function getUniversityHistory(
    req: Request<{ id: string }, unknown, unknown, { limit?: string }>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const id = Number(req.params.id);
    const limit = Math.min(Number(req.query.limit) || 50, 100); // Max 100

    // Check if candidature exists within formation scope
    const candidature = await candidatureRepository.findById(id, formation.id);
    if (!candidature) {
        throw new GlobalError("Candidature introuvable", 404);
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

/**
 * Update annotation for a candidat (responsable scope)
 * PATCH /candidatures/:id/annotation
 */
export async function updateAnnotation(
    req: Request<{ id: string }, unknown, CandidatAnnotationUpdateInput>,
    res: Response,
) {
    const id = Number(req.params.id);

    // Check if candidature exists and belongs to responsable's formation
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const existingCandidature = await candidatureRepository.findById(
        id,
        formation.id,
    );
    if (!existingCandidature) {
        throw new GlobalError("Candidature introuvable", 404);
    }

    const updatedCandidat = await candidatRepository.updateAnnotation(
        existingCandidature.candidat_id,
        req.body,
    );

    if (!updatedCandidat) {
        throw new GlobalError("Impossible de mettre à jour l'annotation", 500);
    }

    return res.status(200).json({
        data: updatedCandidat,
    });
}
