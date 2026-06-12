import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    SessionStatusCreateSchema,
    SessionStatusUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/SessionStatusesController";

const SessionStatusesRoutes = Router();

SessionStatusesRoutes.get(
    "/",
    validateRequest(paginationSchema, "query"),
    list,
);
SessionStatusesRoutes.get("/:id", get);
SessionStatusesRoutes.post(
    "/",
    validateRequest(SessionStatusCreateSchema),
    create,
);
SessionStatusesRoutes.put(
    "/:id",
    validateRequest(SessionStatusUpdateSchema),
    update,
);
SessionStatusesRoutes.delete("/:id", remove);

export default SessionStatusesRoutes;
