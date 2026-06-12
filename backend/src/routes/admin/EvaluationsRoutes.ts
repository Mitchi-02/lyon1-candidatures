import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    EvaluationCreateSchema,
    EvaluationUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/EvaluationsController";

const EvaluationsRoutes = Router();

EvaluationsRoutes.get("/", validateRequest(paginationSchema, "query"), list);
EvaluationsRoutes.get("/:id", get);
EvaluationsRoutes.post("/", validateRequest(EvaluationCreateSchema), create);
EvaluationsRoutes.put(
    "/:id",

    validateRequest(EvaluationUpdateSchema),
    update,
);
EvaluationsRoutes.delete("/:id", remove);

export default EvaluationsRoutes;
