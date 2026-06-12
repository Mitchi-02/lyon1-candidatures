import { Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import {
    FormationCreateInput,
    FormationUpdateInput,
    PaginationQuery,
} from "@/lib/schemas";
import * as FormationsRepo from "@/repositories/admin/FormationsRepository";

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
        FormationsRepo.list(
            req.query.page,
            req.query.page_size,
            req.query.search,
        ),
        FormationsRepo.countAll(req.query.search),
    ]);
    return res.status(200).json({
        data,
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const row = await FormationsRepo.get(Number(req.params.id));
    if (!row) throw new GlobalError("Formation introuvable", 404);
    return res.status(200).json({ data: row });
}

export async function create(
    req: Request<unknown, unknown, FormationCreateInput>,
    res: Response,
) {
    const created = await FormationsRepo.create(req.body);
    return res.status(201).json({ data: created });
}

export async function update(
    req: Request<{ id: string }, unknown, FormationUpdateInput>,
    res: Response,
) {
    const updated = await FormationsRepo.update(
        Number(req.params.id),
        req.body,
    );
    if (!updated) throw new GlobalError("Formation introuvable", 404);
    return res.status(200).json({ data: updated });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    await FormationsRepo.remove(Number(req.params.id));
    return res.status(204).send();
}
