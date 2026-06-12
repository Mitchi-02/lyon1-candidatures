import { Request, Response } from "express";
import * as UserRepo from "@/repositories/UserRepository";
import {
    UserCreateSchema,
    UserUpdateSchema,
    UsersPaginationQuery,
} from "@/lib/schemas";

export async function list(
    req: Request<
        Record<string, string>,
        Record<string, string>,
        Record<string, string>,
        UsersPaginationQuery
    >,
    res: Response,
) {
    const [data, total] = await Promise.all([
        UserRepo.listByRole(
            req.query.page,
            req.query.page_size,
            req.query.role_id,
            req.query.search,
        ),
        UserRepo.countByRole(req.query.role_id, req.query.search),
    ]);
    return res.status(200).json({
        data,
        meta: { total, page: req.query.page, page_size: req.query.page_size },
    });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const user = await UserRepo.findById(Number(req.params.id));
    if (!user)
        return res.status(404).json({ error: "Utilisateur introuvable" });
    return res.status(200).json({ data: user });
}

export async function create(req: Request, res: Response) {
    const validatedData = UserCreateSchema.parse(req.body);
    const user = await UserRepo.create(validatedData);
    return res.status(201).json({ data: user });
}

export async function update(req: Request<{ id: string }>, res: Response) {
    const validatedData = UserUpdateSchema.parse(req.body);
    const user = await UserRepo.update(Number(req.params.id), validatedData);
    return res.status(200).json({ data: user });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    await UserRepo.remove(Number(req.params.id));
    return res.status(204).send();
}
