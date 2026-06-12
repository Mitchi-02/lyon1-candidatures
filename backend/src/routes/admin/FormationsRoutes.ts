import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    FormationCreateSchema,
    FormationUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/FormationsController";

const FormationsRoutes = Router();

FormationsRoutes.get("/", validateRequest(paginationSchema, "query"), list);
FormationsRoutes.get("/:id", get);
FormationsRoutes.post("/", validateRequest(FormationCreateSchema), create);
FormationsRoutes.put(
    "/:id",

    validateRequest(FormationUpdateSchema),
    update,
);
FormationsRoutes.delete("/:id", remove);

export default FormationsRoutes;
