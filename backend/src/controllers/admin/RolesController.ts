import { Request, Response } from "express";
import * as RoleRepo from "@/repositories/RoleRepository";
import { PaginationQuery } from "@/lib/schemas";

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
        RoleRepo.list(req.query.page, req.query.page_size, req.query.search),
        RoleRepo.countAll(req.query.search),
    ]);
    return res.status(200).json({
        data,
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}
