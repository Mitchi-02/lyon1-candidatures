import { NextFunction, Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import { db } from "@/lib/config/db";
import { users } from "@/models";
import { eq } from "drizzle-orm";

export function authorize(allowedRoles: string[]) {
    return async (req: Request, _: Response, next: NextFunction) => {
        if (!req.user) {
            throw new GlobalError("Unauthorized", 401);
        }

        const user = await db.query.users.findFirst({
            where: eq(users.id, req.user.userId),
            with: { role: true },
        });

        if (!user || !allowedRoles.includes(user.role.nom)) {
            throw new GlobalError("Forbidden", 403);
        }

        next();
    };
}
