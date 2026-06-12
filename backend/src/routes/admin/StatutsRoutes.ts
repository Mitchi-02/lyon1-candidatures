import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    StatutCreateSchema,
    StatutUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/StatutsController";

const StatutsRoutes = Router();

StatutsRoutes.get("/", validateRequest(paginationSchema, "query"), list);
StatutsRoutes.get("/:id", get);
StatutsRoutes.post("/", validateRequest(StatutCreateSchema), create);
StatutsRoutes.put("/:id", validateRequest(StatutUpdateSchema), update);
StatutsRoutes.delete("/:id", remove);

export default StatutsRoutes;
