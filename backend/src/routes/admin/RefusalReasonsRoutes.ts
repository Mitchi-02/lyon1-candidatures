import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    RefusalReasonCreateSchema,
    RefusalReasonUpdateSchema,
    paginationSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
} from "@/controllers/admin/RefusalReasonsController";

const RefusalReasonsRoutes = Router();

RefusalReasonsRoutes.get("/", validateRequest(paginationSchema, "query"), list);
RefusalReasonsRoutes.get("/:id", get);
RefusalReasonsRoutes.post(
    "/",
    validateRequest(RefusalReasonCreateSchema),
    create,
);
RefusalReasonsRoutes.put(
    "/:id",

    validateRequest(RefusalReasonUpdateSchema),
    update,
);
RefusalReasonsRoutes.delete("/:id", remove);

export default RefusalReasonsRoutes;
