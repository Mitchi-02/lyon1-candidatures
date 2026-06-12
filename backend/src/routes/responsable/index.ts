import { Router } from "express";
import SessionsRoutes from "./SessionsRoutes";
import EvaluateursRoutes from "./EvaluateursRoutes";
import StatsRoutes from "./StatsRoutes";
import UploadRoutes from "./UploadRoutes";
import CandidatureRoutes from "./CandidatureRoutes";
import HistoriqueRoutes from "./HistoriqueRoutes";
import ActivityRoutes from "./ActivityRoutes";

const ResponsableRoutes = Router();

ResponsableRoutes.use("/sessions", SessionsRoutes);
ResponsableRoutes.use("/evaluateurs", EvaluateursRoutes);
ResponsableRoutes.use("/stats", StatsRoutes);
ResponsableRoutes.use("/uploads", UploadRoutes);
ResponsableRoutes.use("/candidatures", CandidatureRoutes);
ResponsableRoutes.use("/historique", HistoriqueRoutes);
ResponsableRoutes.use("/activities", ActivityRoutes);

export default ResponsableRoutes;
