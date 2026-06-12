import { Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import {
    findById,
    updateProfile,
    updatePassword,
} from "@/repositories/UserRepository";
import { ProfilePasswordInput, ProfileUpdateInput } from "@/lib/schemas";
import { UserResource } from "@/lib/resources";

export async function me(req: Request, res: Response) {
    const user = await findById(req.user.userId);
    if (!user) throw new GlobalError("Utilisateur introuvable", 404);
    return res.status(200).json({ data: UserResource(user) });
}

export async function update(
    req: Request<unknown, unknown, ProfileUpdateInput>,
    res: Response,
) {
    const user = await updateProfile(req.user.userId, req.body);
    return res.status(200).json({ data: UserResource(user) });
}

export async function updatePasswordController(
    req: Request<unknown, unknown, ProfilePasswordInput>,
    res: Response,
) {
    await updatePassword(
        req.user.userId,
        req.body.current_password,
        req.body.new_password,
    );
    return res.status(200).json({ message: "Mot de passe mis à jour" });
}
