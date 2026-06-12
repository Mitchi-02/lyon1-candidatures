import { Router } from "express";
import * as SessionController from "@/controllers/evaluateur/SessionController";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import { sessionsPaginationQuerySchema } from "@/lib/schemas";

const SessionsRoutes = Router();

SessionsRoutes.get(
    "/",
    validateRequest(sessionsPaginationQuerySchema, "query"),
    SessionController.list,
);

SessionsRoutes.get("/:id", SessionController.get);

export default SessionsRoutes;
