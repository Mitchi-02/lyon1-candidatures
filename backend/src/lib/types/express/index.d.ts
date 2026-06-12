import { JwtPayload } from "jsonwebtoken";
import { Request } from "express";
import { PaginationQuery } from "@/lib/schemas";

export {};

declare global {
    namespace Express {
        export interface Request {
            user: JwtPayload & {
                userId: number;
            };
        }
    }
}
