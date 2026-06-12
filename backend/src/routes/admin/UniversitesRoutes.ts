import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    UniversiteCreateSchema,
    UniversiteUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/UniversitesController";

const UniversitesRoutes = Router();

UniversitesRoutes.get("/", validateRequest(paginationSchema, "query"), list);
UniversitesRoutes.get("/:id", get);
UniversitesRoutes.post("/", validateRequest(UniversiteCreateSchema), create);
UniversitesRoutes.put("/:id", validateRequest(UniversiteUpdateSchema), update);
UniversitesRoutes.delete("/:id", remove);

export default UniversitesRoutes;
