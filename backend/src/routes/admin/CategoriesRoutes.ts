import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    CategorieCreateSchema,
    CategorieUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/CategoriesController";

const CategoriesRoutes = Router();

CategoriesRoutes.get("/", validateRequest(paginationSchema, "query"), list);
CategoriesRoutes.get("/:id", get);
CategoriesRoutes.post("/", validateRequest(CategorieCreateSchema), create);
CategoriesRoutes.put(
    "/:id",

    validateRequest(CategorieUpdateSchema),
    update,
);
CategoriesRoutes.delete("/:id", remove);

export default CategoriesRoutes;
