import { Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import {
    RefusalReasonCreateInput,
    RefusalReasonUpdateInput,
    PaginationQuery,
} from "@/lib/schemas";
import * as RefusalReasonsRepo from "@/repositories/admin/RefusalReasonsRepository";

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
        RefusalReasonsRepo.list(req.query.page, req.query.page_size, req.query.search),
        RefusalReasonsRepo.countAll(req.query.search),
    ]);
    return res.status(200).json({
        data,
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const row = await RefusalReasonsRepo.get(Number(req.params.id));
    if (!row) throw new GlobalError("Motif de refus introuvable", 404);
    return res.status(200).json({ data: row });
}

export async function create(
    req: Request<unknown, unknown, RefusalReasonCreateInput>,
    res: Response,
) {
    const created = await RefusalReasonsRepo.create(req.body);
    return res.status(201).json({ data: created });
}

export async function update(
    req: Request<{ id: string }, unknown, RefusalReasonUpdateInput>,
    res: Response,
) {
    const updated = await RefusalReasonsRepo.update(Number(req.params.id), req.body);
    if (!updated) throw new GlobalError("Motif de refus introuvable", 404);
    return res.status(200).json({ data: updated });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    await RefusalReasonsRepo.remove(Number(req.params.id));
    return res.status(204).send();
}
