import { Router } from "express";
import * as HistoriqueController from "@/controllers/responsable/HistoriqueController";

const HistoriqueRoutes = Router();

// List treated candidatures
HistoriqueRoutes.get("/candidatures", HistoriqueController.listCandidatures);

// University statistics
HistoriqueRoutes.get("/universites", HistoriqueController.listUniversites);

// University candidatures detail
HistoriqueRoutes.get(
    "/universites/:universite_id/candidatures",
    HistoriqueController.getUniversiteCandidatures,
);

// Summary statistics
HistoriqueRoutes.get("/stats", HistoriqueController.getStats);

export default HistoriqueRoutes;
