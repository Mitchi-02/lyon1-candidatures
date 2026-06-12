import { Router } from "express";
import * as CandidatureController from "@/controllers/evaluateur/CandidatureController";
import { validateRequest } from "@/middlewares/ValidationMiddleware";

import {
    CandidatureFiltersSchema,
    CandidatureUpdateSchema,
    CandidatAnnotationUpdateSchema,
} from "@/lib/schemas";

const CandidaturesRoutes = Router();

// List candidatures assigned to the evaluateur
CandidaturesRoutes.get(
    "/",
    validateRequest(CandidatureFiltersSchema, "query"),
    CandidatureController.list,
);

// Get stats for candidatures assigned to the evaluateur
CandidaturesRoutes.get("/stats", CandidatureController.stats);

// Update the annotation (candidat data) for a candidature
CandidaturesRoutes.patch(
    "/:id/annotation",
    validateRequest(CandidatAnnotationUpdateSchema, "body"),
    CandidatureController.updateAnnotation,
);

// Get university statistics for a candidature
CandidaturesRoutes.get(
    "/:id/university-stats",
    CandidatureController.getUniversityStats,
);

// Get university history for a candidature
CandidaturesRoutes.get(
    "/:id/university-history",
    CandidatureController.getUniversityHistory,
);

// Get a single candidature
CandidaturesRoutes.get("/:id", CandidatureController.get);

// Update a candidature
CandidaturesRoutes.patch(
    "/:id",
    validateRequest(CandidatureUpdateSchema, "body"),
    CandidatureController.update,
);

export default CandidaturesRoutes;
