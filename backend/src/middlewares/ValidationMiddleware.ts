import { NextFunction, Request, Response } from "express";
import GlobalError from "@/lib/GlobalError";
import { ZodObject, z } from "zod";

export function validateRequest(
    schema: ZodObject<any, any>,
    target?: "body" | "query",
) {
    return (req: Request, _: Response, next: NextFunction) => {
        const source = target || "body";
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            throw next(
                new GlobalError(
                    "Validation error",
                    422,
                    z.treeifyError(result.error),
                ),
            );
        }
        if (target === "query") {
            Object.assign(req.query, result.data);
        } else {
            req[source] = result.data;
        }
        next();
    };
}
