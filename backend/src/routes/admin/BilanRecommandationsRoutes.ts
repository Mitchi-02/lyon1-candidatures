import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    BilanRecommandationCreateSchema,
    BilanRecommandationUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/BilanRecommandationsController";

const BilanRecommandationsRoutes = Router();

BilanRecommandationsRoutes.get(
    "/",
    validateRequest(paginationSchema, "query"),
    list,
);
BilanRecommandationsRoutes.get("/:id", get);
BilanRecommandationsRoutes.post(
    "/",
    validateRequest(BilanRecommandationCreateSchema),
    create,
);
BilanRecommandationsRoutes.put(
    "/:id",

    validateRequest(BilanRecommandationUpdateSchema),
    update,
);
BilanRecommandationsRoutes.delete(
    "/:id",

    remove,
);
export default BilanRecommandationsRoutes;
