import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import { EvaluateurCreateSchema, EvaluateurUpdateSchema } from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/responsable/EvaluateurController";

const router = Router();

router.get("/", list);
router.get("/:id", get);
router.post("/", validateRequest(EvaluateurCreateSchema), create);
router.put("/:id", validateRequest(EvaluateurUpdateSchema), update);
router.delete("/:id", remove);

export default router;
