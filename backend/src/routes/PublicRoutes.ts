import { Router } from "express";
import * as PublicController from "@/controllers/PublicController";

const PublicRoutes = Router();

PublicRoutes.get("/session-types", PublicController.getSessionTypes);
PublicRoutes.get("/session-statuses", PublicController.getSessionStatuses);
PublicRoutes.get("/refusal-reasons", PublicController.getRefusalReasons);
PublicRoutes.get(
    "/candidature-categories",
    PublicController.getCandidatureCategories,
);
PublicRoutes.get(
    "/candidature-evaluations",
    PublicController.getCandidatureEvaluations,
);
PublicRoutes.get("/universites", PublicController.getUniversites);
PublicRoutes.get("/niveaux", PublicController.getNiveaux);
PublicRoutes.get(
    "/bilan-recommandations",
    PublicController.getBilanRecommandations,
);
PublicRoutes.get(
    "/candidature-statuts",
    PublicController.getCandidatureStatuts,
);

export default PublicRoutes;
