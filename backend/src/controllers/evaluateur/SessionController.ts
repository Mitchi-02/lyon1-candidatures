import { Request, Response } from "express";
import * as SessionRepository from "@/repositories/SessionRepository";
import { SessionsPaginationQuery } from "@/lib/schemas";
import GlobalError from "@/lib/GlobalError";
import { SessionResource } from "@/lib/resources";

export async function list(
    req: Request<
        Record<string, string>,
        Record<string, string>,
        Record<string, string>,
        SessionsPaginationQuery
    >,
    res: Response,
) {
    const [sessions, total, candidaturesCounts] = await Promise.all([
        SessionRepository.findAll(
            req.query.page,
            req.query.page_size,
            req.query.search,
            req.user.userId,
            undefined,
            req.query.type_id,
        ),
        SessionRepository.countAll(
            req.query.search,
            req.user.userId,
            undefined,
            req.query.type_id,
        ),
        SessionRepository.countCandidaturesByEvaluateur(req.user.userId),
    ]);

    return res.status(200).json({
        data: sessions.map((session) => ({
            ...SessionResource(session),
            candidatures_count: candidaturesCounts[session.id] ?? 0,
        })),
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const session = await SessionRepository.findById(
        Number(req.params.id),
        req.user.userId,
    );

    if (!session) {
        throw new GlobalError("Session introuvable ou accès non autorisé", 404);
    }

    return res.status(200).json({ data: SessionResource(session) });
}
