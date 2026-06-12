import { NextFunction, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { generateToken } from "@/lib/auth";
import { AuthInput } from "@/lib/schemas";
import { db } from "@/lib/config/db";
import { users, roles } from "@/models";
import { UserResource } from "@/lib/resources";

export async function authenticate(
    req: Request<Record<string, string>, Record<string, string>, AuthInput>,
    res: Response,
) {
    const result = await db
        .select({ users, roles })
        .from(users)
        .innerJoin(roles, eq(users.role_id, roles.id))
        .where(eq(roles.nom, req.body.role))
        .limit(1);

    if (result.length === 0) {
        return res
            .status(404)
            .json({ message: "Aucun utilisateur avec ce rôle" });
    }

    return res.status(200).json({
        token: generateToken(result[0].users.id),
        user: UserResource(result[0]),
    });
}
