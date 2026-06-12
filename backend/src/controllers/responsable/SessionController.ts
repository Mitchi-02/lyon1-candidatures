import { Request, Response } from "express";
import * as SessionRepository from "@/repositories/SessionRepository";
import * as UserRepository from "@/repositories/UserRepository";
import {
    CreateSessionInput,
    UpdateSessionInput,
    SessionsPaginationQuery,
} from "@/lib/schemas";
import GlobalError from "@/lib/GlobalError";
import { SessionResource } from "@/lib/resources";
import {
    exportSessionToExcel,
    cleanupExportFile,
} from "@/services/ExportService";
import { uploadRepository } from "@/repositories/UploadRepository";
import { getByResponsableId } from "@/repositories/admin/FormationsRepository";

export async function list(
    req: Request<
        Record<string, string>,
        Record<string, string>,
        Record<string, string>,
        SessionsPaginationQuery
    >,
    res: Response,
) {
    const [sessions, total] = await Promise.all([
        SessionRepository.findAll(
            req.query.page,
            req.query.page_size,
            req.query.search,
            undefined,
            req.user.userId,
            req.query.type_id,
            req.query.year,
        ),
        SessionRepository.countAll(
            req.query.search,
            undefined,
            req.user.userId,
            req.query.type_id,
            req.query.year,
        ),
    ]);

    const sessionIds = sessions.map((s) => s.id);
    const candidaturesCounts =
        await SessionRepository.countCandidaturesBySessionIds(sessionIds);

    return res.status(200).json({
        data: sessions.map((session) => ({
            ...session,
            candidatures_count: candidaturesCounts[session.id] ?? 0,
        })),
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const sessionId = Number(req.params.id);
    const [session, candidatureStats] = await Promise.all([
        SessionRepository.findById(sessionId),
        SessionRepository.getCandidatureStats(sessionId),
    ]);

    if (!session) {
        throw new GlobalError("Session introuvable", 404);
    }

    if (session.responsable_id !== req.user.userId) {
        throw new GlobalError("Accès non autorisé à cette session", 403);
    }

    return res.status(200).json({
        data: {
            ...SessionResource(session),
            candidatures_count: candidatureStats.total,
            candidatures_with_pdf: candidatureStats.with_pdf,
            candidatures_missing_pdf: candidatureStats.missing_pdf,
        },
    });
}

export async function create(
    req: Request<unknown, unknown, CreateSessionInput>,
    res: Response,
) {
    const formation = await getByResponsableId(req.user.userId);

    if (!formation) {
        throw new GlobalError(
            "Le responsable doit être associé à une formation",
            400,
        );
    }

    const session = await SessionRepository.create(
        req.body,
        req.user.userId,
        formation.id,
    );

    return res.status(201).json({ data: session });
}

export async function update(
    req: Request<{ id: string }, unknown, UpdateSessionInput>,
    res: Response,
) {
    const existingSession = await SessionRepository.findById(
        Number(req.params.id),
    );
    if (!existingSession) {
        throw new GlobalError("Session introuvable", 404);
    }

    if (existingSession.responsable_id !== req.user.userId) {
        throw new GlobalError(
            "Seul le responsable de la session peut la modifier",
            403,
        );
    }

    const updated = await SessionRepository.update(
        Number(req.params.id),
        req.body,
    );
    if (!updated) {
        throw new GlobalError(
            "Erreur lors de la mise à jour de la session",
            500,
        );
    }

    return res.status(200).json({ data: updated });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    const existingSession = await SessionRepository.findById(
        Number(req.params.id),
    );
    if (!existingSession) {
        throw new GlobalError("Session introuvable", 404);
    }

    if (existingSession.responsable_id !== req.user.userId) {
        throw new GlobalError(
            "Seul le responsable de la session peut la supprimer",
            403,
        );
    }

    await SessionRepository.remove(Number(req.params.id));
    return res.status(204).send();
}

export async function exportSession(
    req: Request<{ id: string }>,
    res: Response,
) {
    const sessionId = Number(req.params.id);

    // Verify session exists and user has access
    const session = await SessionRepository.findById(sessionId);
    if (!session) {
        throw new GlobalError("Session introuvable", 404);
    }

    if (session.responsable_id !== req.user.userId) {
        throw new GlobalError("Accès non autorisé à cette session", 403);
    }

    // Get original bordereau filename from upload batches
    const batches = await uploadRepository.getBatchesBySession(sessionId);
    const originalFilename = batches[0]?.bordereau_filename || undefined;

    try {
        // Generate Excel file
        const { filepath, filename } = await exportSessionToExcel(
            sessionId,
            originalFilename,
        );

        // Send file
        res.download(filepath, filename, async (err) => {
            // Clean up after sending
            await cleanupExportFile(filepath);

            if (err) {
                console.error("Error sending export file:", err);
            }
        });
    } catch (error) {
        console.error("Error exporting session:", error);
        throw new GlobalError("Erreur lors de l'export de la session", 500);
    }
}
