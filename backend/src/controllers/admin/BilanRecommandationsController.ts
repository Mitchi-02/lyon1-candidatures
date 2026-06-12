import { Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import {
    BilanRecommandationCreateInput,
    BilanRecommandationUpdateInput,
    PaginationQuery,
} from "@/lib/schemas";
import * as BilanRecommandationsRepo from "@/repositories/admin/BilanRecommandationsRepository";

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
        BilanRecommandationsRepo.list(
            req.query.page,
            req.query.page_size,
            req.query.search,
        ),
        BilanRecommandationsRepo.countAll(req.query.search),
    ]);
    return res.status(200).json({
        data,
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const row = await BilanRecommandationsRepo.get(Number(req.params.id));
    if (!row) throw new GlobalError("Bilan recommandation introuvable", 404);
    return res.status(200).json({ data: row });
}

export async function create(
    req: Request<unknown, unknown, BilanRecommandationCreateInput>,
    res: Response,
) {
    const created = await BilanRecommandationsRepo.create(req.body);
    return res.status(201).json({ data: created });
}

export async function update(
    req: Request<{ id: string }, unknown, BilanRecommandationUpdateInput>,
    res: Response,
) {
    const updated = await BilanRecommandationsRepo.update(
        Number(req.params.id),
        req.body,
    );
    if (!updated)
        throw new GlobalError("Bilan recommandation introuvable", 404);
    return res.status(200).json({ data: updated });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    await BilanRecommandationsRepo.remove(Number(req.params.id));
    return res.status(204).send();
}
