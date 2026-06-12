import { Router } from "express";
import * as SessionController from "@/controllers/responsable/SessionController";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    CreateSessionSchema,
    UpdateSessionSchema,
    sessionsPaginationQuerySchema,
} from "@/lib/schemas";

const SessionsRoutes = Router();

SessionsRoutes.get(
    "/",
    validateRequest(sessionsPaginationQuerySchema, "query"),
    SessionController.list,
);

SessionsRoutes.get("/:id", SessionController.get);

SessionsRoutes.post(
    "/",
    validateRequest(CreateSessionSchema),
    SessionController.create,
);

SessionsRoutes.put(
    "/:id",
    validateRequest(UpdateSessionSchema),
    SessionController.update,
);

SessionsRoutes.delete("/:id", SessionController.remove);
SessionsRoutes.get("/:id/export", SessionController.exportSession);

export default SessionsRoutes;
