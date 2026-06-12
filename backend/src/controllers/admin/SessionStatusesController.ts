import { Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import {
    SessionStatusCreateInput,
    SessionStatusUpdateInput,
    PaginationQuery,
} from "@/lib/schemas";
import * as SessionStatusesRepo from "@/repositories/admin/SessionStatusesRepository";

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
        SessionStatusesRepo.list(req.query.page, req.query.page_size, req.query.search),
        SessionStatusesRepo.countAll(req.query.search),
    ]);
    return res.status(200).json({
        data,
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const row = await SessionStatusesRepo.get(Number(req.params.id));
    if (!row) throw new GlobalError("Statut de session introuvable", 404);
    return res.status(200).json({ data: row });
}

export async function create(
    req: Request<unknown, unknown, SessionStatusCreateInput>,
    res: Response,
) {
    const created = await SessionStatusesRepo.create(req.body);
    return res.status(201).json({ data: created });
}

export async function update(
    req: Request<{ id: string }, unknown, SessionStatusUpdateInput>,
    res: Response,
) {
    const updated = await SessionStatusesRepo.update(Number(req.params.id), req.body);
    if (!updated) throw new GlobalError("Statut de session introuvable", 404);
    return res.status(200).json({ data: updated });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    await SessionStatusesRepo.remove(Number(req.params.id));
    return res.status(204).send();
}
