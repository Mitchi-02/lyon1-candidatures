import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    AdminCreateSessionSchema,
    AdminUpdateSessionSchema,
    paginationQuerySchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/SessionsController";

const SessionsRoutes = Router();

SessionsRoutes.get("/", validateRequest(paginationQuerySchema, "query"), list);
SessionsRoutes.get("/:id", get);
SessionsRoutes.post("/", validateRequest(AdminCreateSessionSchema), create);
SessionsRoutes.put(
    "/:id",

    validateRequest(AdminUpdateSessionSchema),
    update,
);
SessionsRoutes.delete("/:id", remove);

export default SessionsRoutes;
