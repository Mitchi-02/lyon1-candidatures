import { Request, Response } from "express";
import bcrypt from "bcrypt";
import * as EvaluateurRepo from "@/repositories/EvaluateurRepository";
import * as FormationsRepo from "@/repositories/admin/FormationsRepository";
import GlobalError from "@/lib/GlobalError";
import { UserResource } from "@/lib/resources";
import {
    EvaluateurCreateInput,
    EvaluateurUpdateInput,
    PaginationQuery,
} from "@/lib/schemas";

export async function list(
    req: Request<
        Record<string, string>,
        Record<string, string>,
        Record<string, string>,
        PaginationQuery
    >,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const rows = await EvaluateurRepo.listEvaluateurs(
        formation.id,
        req.query.search,
    );
    return res.status(200).json({ data: rows.map(UserResource) });
}

export async function get(req: Request<{ id: string }>, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const evaluateur = await EvaluateurRepo.getEvaluateur(
        Number(req.params.id),
        formation.id,
    );
    if (!evaluateur) throw new GlobalError("Évaluateur introuvable", 404);

    return res.status(200).json({ data: UserResource(evaluateur) });
}

export async function create(
    req: Request<unknown, unknown, EvaluateurCreateInput>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    const hashed = await bcrypt.hash(req.body.password, 10);

    try {
        const evaluateur = await EvaluateurRepo.createEvaluateur({
            nom: req.body.nom,
            prenom: req.body.prenom,
            email: req.body.email,
            password: hashed,
            formation_id: formation.id,
        });
        if (!evaluateur)
            throw new GlobalError("Impossible de créer l'évaluateur", 500);
        return res.status(201).json({ data: UserResource(evaluateur) });
    } catch (error: unknown) {
        let code: string | undefined;
        if (typeof error === "object" && error !== null) {
            if ("code" in error && typeof error.code === "string") {
                code = error.code;
            } else if ("cause" in error && typeof error.cause === "object" && error.cause !== null && "code" in error.cause && typeof error.cause.code === "string") {
                code = error.cause.code;
            }
        }
        if (code === "23505") throw new GlobalError("Email déjà utilisé", 409);
        throw error;
    }
}

export async function update(
    req: Request<{ id: string }, unknown, EvaluateurUpdateInput>,
    res: Response,
) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    try {
        const evaluateur = await EvaluateurRepo.updateEvaluateur(
            Number(req.params.id),
            req.body,
            formation.id,
        );
        if (!evaluateur) throw new GlobalError("Évaluateur introuvable", 404);
        return res.status(200).json({ data: UserResource(evaluateur) });
    } catch (error: unknown) {
        let code: string | undefined;
        if (typeof error === "object" && error !== null) {
            if ("code" in error && typeof error.code === "string") {
                code = error.code;
            } else if ("cause" in error && typeof error.cause === "object" && error.cause !== null && "code" in error.cause && typeof error.cause.code === "string") {
                code = error.cause.code;
            }
        }
        if (code === "23505") throw new GlobalError("Email déjà utilisé", 409);
        throw error;
    }
}

export async function remove(req: Request<{ id: string }>, res: Response) {
    const formation = await FormationsRepo.getByResponsableId(req.user.userId);
    if (!formation) throw new GlobalError("Formation introuvable", 404);

    await EvaluateurRepo.deleteEvaluateur(Number(req.params.id), formation.id);

    return res.status(204).send();
}
