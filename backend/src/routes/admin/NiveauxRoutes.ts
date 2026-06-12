import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    NiveauCreateSchema,
    NiveauUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/NiveauxController";

const NiveauxRoutes = Router();

NiveauxRoutes.get("/", validateRequest(paginationSchema, "query"), list);
NiveauxRoutes.get("/:id", get);
NiveauxRoutes.post("/", validateRequest(NiveauCreateSchema), create);
NiveauxRoutes.put(
    "/:id",

    validateRequest(NiveauUpdateSchema),
    update,
);
NiveauxRoutes.delete("/:id", remove);

export default NiveauxRoutes;
