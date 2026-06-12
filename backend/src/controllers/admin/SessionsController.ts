import { Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import {
    AdminCreateSessionInput,
    AdminUpdateSessionInput,
    PaginationQuery,
} from "@/lib/schemas";
import * as SessionRepository from "@/repositories/SessionRepository";
import { SessionResource } from "@/lib/resources";

export async function list(
    req: Request<
        Record<string, string>,
        Record<string, string>,
        Record<string, string>,
        PaginationQuery
    >,
    res: Response,
) {
    const [data, total] = await Promise.all([
        SessionRepository.findAll(
            req.query.page,
            req.query.page_size,
            req.query.search,
            undefined,
            undefined,
        ),
        SessionRepository.countAll(req.query.search, undefined, undefined),
    ]);

    return res.status(200).json({
        data: data.map(SessionResource),
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const session = await SessionRepository.findById(Number(req.params.id));

    if (!session) {
        throw new GlobalError("Session introuvable", 404);
    }

    return res.status(200).json({ data: SessionResource(session) });
}

export async function create(
    req: Request<unknown, unknown, AdminCreateSessionInput>,
    res: Response,
) {
    const session = await SessionRepository.create(
        req.body,
        req.body.responsable_id,
        req.body.formation_id,
    );

    if (!session) {
        throw new GlobalError("Impossible de créer la session", 500);
    }

    return res.status(201).json({ data: SessionResource(session) });
}

export async function update(
    req: Request<{ id: string }, unknown, AdminUpdateSessionInput>,
    res: Response,
) {
    const existingSession = await SessionRepository.findById(
        Number(req.params.id),
    );
    if (!existingSession) {
        throw new GlobalError("Session introuvable", 404);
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

    return res.status(200).json({ data: SessionResource(updated) });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    const existingSession = await SessionRepository.findById(
        Number(req.params.id),
    );
    if (!existingSession) {
        throw new GlobalError("Session introuvable", 404);
    }

    await SessionRepository.remove(Number(req.params.id));
    return res.status(204).send();
}
