import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import {
    CandidatAnnotationUpdateSchema,
    CandidatureCreateSchema,
    CandidatureUpdateSchema,
    DistributeCandidaturesSchema,
} from "@/lib/schemas";
import {
    list,
    get,
    create,
    update,
    remove,
    stats,
    history,
    distribute,
    getUniversityStats,
    getUniversityHistory,
    updateAnnotation,
} from "@/controllers/responsable/CandidatureController";

const CandidatureRoutes = Router();

// Stats must be before :id to avoid conflict
CandidatureRoutes.get("/stats", stats);

// History for a candidat
CandidatureRoutes.get("/history/:candidat_id", history);

// Distribute candidatures across evaluators
CandidatureRoutes.post(
    "/distribute",
    validateRequest(DistributeCandidaturesSchema),
    distribute,
);

// CRUD operations
CandidatureRoutes.get("/", list);

// University stats and history - before /:id to avoid conflict
CandidatureRoutes.get("/:id/university-stats", getUniversityStats);
CandidatureRoutes.get("/:id/university-history", getUniversityHistory);

CandidatureRoutes.patch(
    "/:id/annotation",
    validateRequest(CandidatAnnotationUpdateSchema, "body"),
    updateAnnotation,
);

CandidatureRoutes.get("/:id", get);
CandidatureRoutes.post("/", validateRequest(CandidatureCreateSchema), create);
CandidatureRoutes.patch(
    "/:id",
    validateRequest(CandidatureUpdateSchema),
    update,
);
CandidatureRoutes.delete("/:id", remove);

export default CandidatureRoutes;
