import { Router } from "express";
import SessionsRoutes from "./SessionsRoutes";
import CandidaturesRoutes from "./CandidaturesRoutes";
import StatsRoutes from "./StatsRoutes";
import HistoriqueRoutes from "./HistoriqueRoutes";
import ActivityRoutes from "./ActivityRoutes";

const EvaluateurRoutes = Router();

EvaluateurRoutes.use("/sessions", SessionsRoutes);
EvaluateurRoutes.use("/candidatures", CandidaturesRoutes);
EvaluateurRoutes.use("/stats", StatsRoutes);
EvaluateurRoutes.use("/historique", HistoriqueRoutes);
EvaluateurRoutes.use("/activities", ActivityRoutes);

export default EvaluateurRoutes;
