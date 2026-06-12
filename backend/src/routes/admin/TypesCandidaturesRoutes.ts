import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    TypeCandidatureCreateSchema,
    TypeCandidatureUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/TypesCandidaturesController";

const TypesCandidaturesRoutes = Router();

TypesCandidaturesRoutes.get(
    "/",
    validateRequest(paginationSchema, "query"),
    list,
);
TypesCandidaturesRoutes.get("/:id", get);
TypesCandidaturesRoutes.post(
    "/",
    validateRequest(TypeCandidatureCreateSchema),
    create,
);
TypesCandidaturesRoutes.put(
    "/:id",
    validateRequest(TypeCandidatureUpdateSchema),
    update,
);
TypesCandidaturesRoutes.delete("/:id", remove);
export default TypesCandidaturesRoutes;
